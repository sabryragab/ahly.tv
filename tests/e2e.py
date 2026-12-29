"""End-to-end check of the TV app in real Google Chrome (same engine family as the
Android TV WebView). Loads the bundled page from file://, drives it with arrow
keys like the remote, opens every channel list and radio list, and plays the
first streams. Writes test-report.txt; exits non-zero if a list fails to load."""
import sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGE = Path(sys.argv[1]).resolve().as_uri()
lines, failed = [], False


REPORT = Path("test-report.txt")
REPORT.write_text("", encoding="utf-8")


def log(s):
    print(s, flush=True)
    lines.append(s)
    with REPORT.open("a", encoding="utf-8") as f:
        f.write(s + "\n")


def wait_tiles(page, grid, timeout=30):
    end = time.time() + timeout
    while time.time() < end:
        n = page.locator(f"{grid} .card").count()
        if n:
            return n
        if page.locator(f"{grid} .state b").count():
            return -1
        time.sleep(0.5)
    return 0


def media_plays(page, sel, timeout=25):
    end = time.time() + timeout
    while time.time() < end:
        t = page.evaluate(f"(()=>{{const m=document.querySelector('{sel}');return m?m.currentTime:0}})()")
        if t and t > 0.5:
            return True
        time.sleep(1)
    return False


def main():
  global failed
  with sync_playwright() as p:
      b = p.chromium.launch(channel="chrome", args=[
          "--allow-file-access-from-files", "--disable-web-security",
          "--autoplay-policy=no-user-gesture-required", "--mute-audio"])
      page = b.new_page(viewport={"width": 1920, "height": 1080})
      # behave like an older TV WebView: remove newer DOM methods before the app loads
      page.add_init_script("delete Element.prototype.replaceChildren; delete Document.prototype.replaceChildren; delete DocumentFragment.prototype.replaceChildren;")
      # the run can start at any hour or weekday: keep timed full screens and pop-ups from covering the page
      page.add_init_script("try{localStorage.setItem('ahlytv:iqFull','false');localStorage.setItem('ahlytv:occOn','false');localStorage.setItem('ahlytv:matchPop','false');localStorage.setItem('ahlytv:adhanOn','false');localStorage.setItem('ahlytv:rem',JSON.stringify({kahf:false,fast:false,white:false,hour:false,ashura:false,salawat:false}))}catch(e){}")
      errors = []
      page.on("pageerror", lambda e: errors.append(str(e)))
      page.goto(PAGE)
      page.wait_for_timeout(1500)

      # remote navigation: start on the home tab, move right through the tabs
      focused = page.evaluate("document.activeElement && document.activeElement.textContent.trim()")
      log(f"focus on open: {focused}")
      page.evaluate("tvKey('R')")
      log(f"after RIGHT: {page.evaluate('document.activeElement.textContent.trim()')}")
      page.evaluate("tvKey('D')")
      log(f"after DOWN: {page.evaluate('document.activeElement.className')}")
      bad_nav = []
      for v in ["home", "apps", "prayer", "azkar", "quran", "tv", "radio", "settings"]:
          page.evaluate(f"show('{v}');focusView()")
          page.wait_for_timeout(500)
          page.evaluate("tvKey('U')")
          page.wait_for_timeout(200)
          inside = page.evaluate("!document.activeElement.classList.contains('tab')")
          ok_back = page.evaluate("(()=>{let n=0;while(!document.activeElement.classList.contains('tab')&&n++<60)tvKey('D');return document.activeElement.classList.contains('tab')&&document.activeElement.dataset.view===view})()")
          if not (inside and ok_back):
              bad_nav.append(v)
      log(f"nav: Up from the dock enters the page and Down returns to the same dock item: {not bad_nav} {bad_nav}")
      if bad_nav:
          failed = True
      page.evaluate("show('home')")
      log(f"Hls loaded: {page.evaluate('!!window.Hls')}")
      log("prayer: " + page.locator("#home-prayers").inner_text().replace(chr(10), " "))
      nx = page.locator("#nx-name").inner_text()
      log(f"next prayer card: {nx} {page.locator('#nx-cd').inner_text()}")
      if nx.strip() in ("", "—") or not page.locator("#home-prayers .pr").count():
          failed = True
          log("PRAYER TIMES MISSING")

      page.evaluate("show('apps')")
      log("apps tab: " + page.locator("#apps-grid").inner_text().strip()[:60])
      # TV lists
      page.evaluate("show('tv')")
      chips = page.locator("#tv-sources .chip:not(.add)")
      for i in range(chips.count()):
          name = chips.nth(i).inner_text()
          chips.nth(i).click()
          page.wait_for_timeout(300)
          n = wait_tiles(page, "#v-tv")
          if n <= 0:
              failed = True
              log(f"TV {name}: FAILED to load")
              continue
          played = 0
          for k in range(min(2, n)):
              page.evaluate(f"playChannel({k})")
              ok = media_plays(page, "#video")
              played += ok
              page.evaluate("closePlayer()")
          log(f"TV {name}: {n} channels, first 2 played: {played}/2")
      page.evaluate("show('tv')")
      page.locator("#tv-sources .chip").first.click()
      wait_tiles(page, "#v-tv")
      page.screenshot(path="shot-tv.png")
      # IPTV section: playlist sent from the phone page, remote keys, playback
      page.evaluate("onPhoneAdd({id:'utest',name:'قايمة من الموبايل',url:'https://raw.githubusercontent.com/sabryragab/ahly.tv/main/data/tv-arabic.m3u'})")
      page.wait_for_timeout(4000)
      page.evaluate("show('iptv')")
      page.wait_for_timeout(500)
      tiles = page.locator("#iv-body .tl").count()
      log(f"iptv hub tiles: {tiles}")
      if tiles != 4:
          failed = True
      page.screenshot(path="shot-iptv-home.png")
      n = page.evaluate("(ipGo('live'),IP.list.length)")
      log("iptv: playlist from phone loaded " + str(n) + " channels in " + str(page.evaluate("IP.cats.length")) + " categories, view: " + page.evaluate("view"))
      if n <= 0:
          failed = True
      st = page.evaluate("(()=>{focusEl(document.querySelector('#iv-body .lt'));tvKey('R');const a=[IP.cats.length,IP.list.length];tvKey('CL');a.push(favs.length);tvKey('CL');return a.join(',')})()")
      log("iptv remote (cats,listLen | favs after long OK): " + st)
      page.evaluate("IP.cat=0;IP.idx=0;ipFilter()")
      page.screenshot(path="shot-iptv-live.png")
      page.screenshot(path="shot-iptv.png")
      page.evaluate("focusEl(document.querySelector('#iv-body .lt'));tvKey('C')")
      okp = media_plays(page, "#video")
      log("iptv: OK plays the selected channel: " + str(okp))
      page.evaluate("closePlayer()")
      page.evaluate("openAddPanel()")
      page.wait_for_timeout(300)
      log(f"add-from-phone panel shows: {page.locator('#pl-panel').is_visible()}")
      page.screenshot(path="shot-add.png")
      page.evaluate("document.querySelector('#pl-close').click()")
      page.evaluate("deletePlaylist('utest')")

      # Radio lists
      page.evaluate("show('radio')")
      chips = page.locator("#rd-sources .chip")
      for i in range(chips.count()):
          name = chips.nth(i).inner_text()
          chips.nth(i).click()
          page.wait_for_timeout(300)
          n = wait_tiles(page, "#rd-grid")
          if n <= 0:
              failed = True
              log(f"Radio {name}: FAILED to load")
              continue
          played = 0
          for k in range(min(3, n)):
              page.locator("#rd-grid .card").nth(k).click()
              played += media_plays(page, "#radio", 15)
              page.evaluate("hideNowPlaying()")
          page.evaluate("stopRadio()")
          log(f"Radio {name}: {n} stations, first 3 played: {played}/3")
          tops = page.evaluate("Array.from(document.querySelectorAll('#rd-grid .card')).slice(0,5).map(e=>Math.round(e.getBoundingClientRect().top))")
          if max(tops) - min(tops) > 12:
              failed = True
              log(f"RADIO CARDS NOT IN A ROW: {tops}")
          if i == 0:
              page.screenshot(path="shot-radio.png")

      # adhan overlay + azkar counter
      page.evaluate("showAdhan('dhuhr')")
      log(f"adhan overlay shows: {page.locator('#adhan').is_visible()}")
      page.evaluate("tvKey('C')")
      log(f"adhan closes with OK: {not page.locator('#adhan').is_visible()}")
      page.evaluate("show('azkar')")
      page.wait_for_timeout(300)
      before = page.locator("#zk-cnt").inner_text()
      page.locator("#zk-reader").click()
      log(f"azkar counter: {before} -> {page.locator('#zk-cnt').inner_text()}")
      page.wait_for_timeout(1200)  # a finished zikr moves on by itself
      page.evaluate("document.querySelector('#zk-reader').focus(); tvKey('L')")
      log(f"azkar next with LEFT: {page.locator('#zk-pos').inner_text()}")
      fs = page.evaluate("getComputedStyle(document.querySelector('#zk-text p')).fontSize")
      log(f"azkar font size at 1920px: {fs}")
      page.screenshot(path="shot-azkar.png")
      page.locator("#zk-listen").click()
      ok = media_plays(page, '#zk-audio', 25)
      st = page.evaluate("(()=>{const a=document.querySelector('#zk-audio');return {src:a.currentSrc,paused:a.paused,rs:a.readyState,ns:a.networkState,err:a.error&&a.error.code,t:a.currentTime}})()")
      log(f"azkar audio plays: {ok} {st}")
      page.evaluate("stopZkAudio()")
      # Quran library
      page.evaluate("show('quran')")
      page.wait_for_timeout(2500)
      ns = page.locator("#q-surahs .surah").count()
      log(f"quran library: {ns} surahs, {page.locator('#q-reciters .chip').count()} reciters")
      if ns != 114:
          failed = True
      page.locator("#q-surahs .surah").nth(17).click()
      log(f"quran audio plays (Al-Kahf): {media_plays(page, '#radio', 20)} {page.locator('#np-name').inner_text()}")
      log(f"now playing screen shows: {page.locator('#nowp').is_visible()} title: {page.locator('#nw-ttl').inner_text()}")
      page.wait_for_timeout(3000)
      end = time.time() + 12
      while time.time() < end and not page.evaluate("qSeg?qSeg.length:0"):
          time.sleep(0.5)
      nseg = page.evaluate("qSeg?qSeg.length:0")
      ay = page.locator('#nw-ac').inner_text()
      log(f"quran ayahs on screen: {nseg} segments, estimated={page.evaluate('!!(qSeg&&qSeg.est)')}, text: {ay[:40]}")
      if not nseg or len(ay) < 5:
          failed = True
      page.screenshot(path="shot-nowplaying.png")
      page.evaluate("stopRadio()")
      # favourites, recent, channel number
      page.evaluate("show('tv')")
      page.locator("#tv-sources .chip:not(.add)").nth(0).click()
      wait_tiles(page, "#v-tv")
      fav = page.evaluate("(()=>{const c=document.querySelector('#v-tv .card');c.focus();tvKey('CL');return document.querySelector('#tv-sources .chip').textContent})()")
      log(f"long OK adds favourite: {fav}")
      page.evaluate("tvKey('CL')")
      # screensaver
      page.evaluate("show('home')")
      page.wait_for_timeout(2500)
      log(f"weather: {page.locator('#wx-now').inner_text()} {page.locator('#wx-t').inner_text()}")
      log("top match card: " + page.locator('#ahly').inner_text().replace(chr(10),' ')[:120])
      log(f"verse/hadith: {page.locator('#ayah').inner_text()[:60]}")
      page.evaluate("lastInput=Date.now()-11*60000")
      page.wait_for_timeout(1600)
      sv = page.locator('#saver').is_visible()
      page.screenshot(path="shot-saver.png")
      page.evaluate("tvKey('R')")
      log(f"screensaver after idle: {sv}, closes on key: {not page.locator('#saver').is_visible()}")
      if not sv:
          failed = True
      # themes + density + tabs
      for t in ["saudi","zamalek","hilal","nasr","ittihad","light","ramadan","custom"]:
          page.evaluate(f"themeId='{t}';applyTheme()")
      page.evaluate("store.set('name','أبو يوسف');renderGreet()")
      page.evaluate("cols=8;applyCols();store.set('tabHidden',['radio']);applyTabs()")
      vis = page.evaluate("[...document.querySelectorAll('#tabs .tab')].filter(b=>!b.hidden).length")
      colvar = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--cols')")
      log("themes applied, greeting: " + page.locator("#greet").inner_text()[:20] + ", visible tabs after hiding radio: " + str(vis) + ", cols: " + colvar)
      if vis != 10: failed = True
      page.evaluate("themeId='ahly';store.set('tabHidden',[]);applyTabs();applyTheme()")
      page.evaluate("showGuest()")
      page.wait_for_timeout(3500)
      log(f"guest mode shows: {page.locator('#guest').is_visible()} text: {page.locator('#g-wel').inner_text()}")
      page.screenshot(path="shot-guest.png")
      page.evaluate("tvBack()")
      log(f"guest mode closes on back: {not page.locator('#guest').is_visible()}")
      hs = page.evaluate("(async()=>{const h=await findHaram();return h.makkah.length+'/'+h.madinah.length})()")
      log(f"haram live streams found (makkah/madinah): {hs}")
      log(f"sky phase: {page.evaluate('skyNow')}, weather card: {page.evaluate('document.querySelector(\"#wx\").className')}")
      page.screenshot(path="shot-home.png", full_page=True)
      rel = page.evaluate("(async()=>{const t=await (await fetch('https://raw.githubusercontent.com/sabryragab/ahly.tv/main/data/tv-religious.m3u')).text();return t.split('\\n').filter(l=>l.startsWith('#EXTINF')).map(l=>l.slice(l.lastIndexOf(',')+1)).slice(0,12).join(' | ')})()")
      log(f"islamic list starts with: {rel}")

      log(f"page errors: {errors if errors else 'none'}")
      b.close()


try:
    main()
except Exception:
    import traceback
    log("CRASH: " + traceback.format_exc())
    failed = True
sys.exit(1 if failed else 0)
