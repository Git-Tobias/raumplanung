"""Browser tests use only the generated app and synthetic edits in isolated contexts."""
import os, json, time, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '.git' / 'qa'
OUT.mkdir(exist_ok=True, parents=True)

def launch(p):
    return p.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])

def page_for(browser, width, height, webgl=False):
    page = browser.new_page(viewport=dict(width=width,height=height), is_mobile=width<960,has_touch=True,locale='de-DE')
    page.set_default_timeout(12000)
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    def resource(route):
        url = route.request.url
        prefix = 'https://cdn.jsdelivr.net/npm/three@0.169.0/'
        if webgl and url.startswith(prefix) and url[len(prefix):] in ['build/three.module.js','examples/jsm/geometries/RoundedBoxGeometry.js']:
            route.fulfill(path=Path(os.environ['THREE'])/url[len(prefix):],content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'})
        else:
            route.abort()
    page.route('**/*',resource)
    if not webgl:
        page.add_init_script('window.WebGL2RenderingContext=undefined')
    site='https://git-tobias.github.io/raumplanung/'
    page.route(site,lambda r:r.fulfill(path=ROOT/'index.html',content_type='text/html'))
    page.goto(site)
    page.wait_for_selector('#map #architecture')
    return page

def motion(page):
    page.evaluate("""() => {
      const draw=drawFlat
      window.frames=0
      drawFlat=()=>{frames++;draw()}
      keys.w=1;wake()
    }""")
    page.wait_for_timeout(500)
    t0=time.monotonic()
    start=page.evaluate('[frames,x,z]')
    page.wait_for_timeout(1500)
    end=page.evaluate('keys={};[frames,x,z]')
    fps=(end[0]-start[0])/(time.monotonic()-t0)
    # A slow renderer can still have a movement frame queued on key release.
    # Wait for the final full-resolution draw before measuring inactivity.
    page.wait_for_function('!pending && motionScale===1',timeout=3000)
    idle=page.evaluate('frames')
    page.wait_for_timeout(400)
    print('FPS',round(fps,1),'idle',page.evaluate('frames')-idle,flush=True)
    assert end[0]>start[0] and page.evaluate('frames')==idle

def snapshot(page, name, selector=None):
    """Compare mean RGB values by tile, without publishing screenshots."""
    from PIL import Image, ImageStat
    import base64, io
    target=page.locator(selector) if selector else page
    image=Image.open(io.BytesIO(target.screenshot(path=str(OUT/(name+'.png')),animations='disabled')))
    w,h=image.size
    samples=[]
    for y in range(16):
        for x in range(16):
            box=(x*w//16,y*h//16,(x+1)*w//16,(y+1)*h//16)
            samples.extend(round(v) for v in ImageStat.Stat(image.crop(box)).mean[:3])
    assert max(samples)-min(samples)>32,(name,'leere Ansicht')
    current[name]=base64.b64encode(bytes(samples)).decode()
    if not record:
        diff=[abs(i-j) for i,j in zip(samples,base64.b64decode(reference[name]),strict=True)]
        if sum(diff)/len(diff)>3.5 or sum(d>26 for d in diff)>16:
            failures.append(name)

def tap_sofa(page):
    xy=page.evaluate("""() => {
      const i=items.findIndex(o=>o.k===melva)
      const rect=map.querySelector('[data-i="'+i+'"]').getBoundingClientRect()
      return [rect.x+rect.width/2,rect.y+rect.height/2]
    }""")
    page.touchscreen.tap(*xy)
    assert page.evaluate('get()?.k===melva')

def standard(browser):
    pg=page_for(browser,390,844)
    start=pg.evaluate('state()')
    pg.evaluate("change(()=>{items[0].off=true;items[1].price=321;$('hour').value=9})")
    edited=pg.evaluate('state()')
    assert edited!=start
    pg.locator('#inspector').tap()
    button=pg.get_by_role('button',name='Standard wiederherstellen')
    pg.once('dialog',lambda dialog:dialog.dismiss())
    button.tap()
    assert pg.evaluate('state()')==edited
    pg.once('dialog',lambda dialog:dialog.accept())
    button.tap()
    assert pg.evaluate('state()')==start
    pg.locator('#undo').tap()
    assert pg.evaluate('state()')==edited
    pg.locator('#inspector').tap()
    pg.once('dialog',lambda dialog:dialog.accept())
    button.tap()
    pg.reload()
    pg.wait_for_selector('#map #architecture')
    assert pg.evaluate('state()')==start and not pg.errors
    pg.close()

def mobile(browser,w,h):
    pg=page_for(browser,w,h)
    if w==390:snapshot(pg,'mobil')
    pg.select_option('#level',index=1)
    before=pg.evaluate('state()')
    tap_sofa(pg)
    if w in (390,844):snapshot(pg,f'auswahl-{w}')
    for id in ('stage','turn','remove','copy','inspector','undo'):
        box=pg.locator('#'+id).bounding_box()
        assert box['height']>=(175 if id=='stage' else 44) and box['width']>=44,(w,id,box)
        assert 0<=box['y'] and box['y']+box['height']<=h and box['x']+box['width']<=w,(w,id,box)
    pg.evaluate('''() => {
        $('turn').addEventListener('click',()=>{
            const start=performance.now()
            requestAnimationFrame(()=>window.responseMs=performance.now()-start)
        },{once:true,capture:true})
    }''')
    pg.locator('#turn').tap()
    pg.wait_for_function('window.responseMs!==undefined')
    print(w,'Drehen bis zum nächsten Frame',pg.evaluate('Math.round(responseMs)'),'ms')
    assert pg.evaluate('state()')!=before and pg.evaluate('scrollY===0 && stage.clientHeight>140')
    pg.locator('#undo').tap()
    assert pg.evaluate('state()')==before
    tap_sofa(pg)
    pg.locator('#inspector').tap()
    pg.wait_for_timeout(230)
    assert pg.locator('#editor').is_visible()
    if w==390:snapshot(pg,'details')
    pg.locator('#collapse').tap()
    assert not pg.locator('#sidebar').is_visible()
    pg.locator('#deselect').tap()
    if w==390:
        pg.evaluate('selected=items.findIndex(o=>o.k===setago);refresh()')
        pg.locator('#quick #lightToggle').tap()
        assert pg.evaluate('!get().lit')
        pg.locator('#undo').tap()
        pg.evaluate('selected=items.findIndex(o=>o.k===homary);refresh()')
        pg.locator('#quick #tray').tap()
        assert pg.evaluate('get().trayOpen')
        pg.locator('#undo').tap()
    pg.select_option('#level',index=2)
    assert pg.evaluate('document.documentElement.scrollWidth===innerWidth')
    assert pg.locator('#quick #erg').is_visible()
    pg.locator('#erg').tap()
    assert pg.evaluate('erg().assembled')
    pg.locator('#undo').tap()
    assert pg.evaluate('state()')==before
    assert not pg.errors,pg.errors
    pg.close()

def prices(browser):
    pg=page_for(browser,390,844)
    pg.locator('#prices').tap()
    rows=pg.locator('#priceRows')
    assert '€' not in rows.inner_text() and not rows.locator(':checked').count()
    sofa=rows.locator('[data-buy-index="0"]')
    sofa.tap()
    rows.locator('[data-buy-index]').nth(1).tap()
    assert '2.078,99' in pg.inner_text('#budget')
    pg.wait_for_timeout(300)
    snapshot(pg,'preise')
    pg.locator('#showBuy').tap()
    assert rows.locator('[data-amount]').count()==2
    rows.locator('[data-amount="0"]').tap()
    pg.fill('#price','-99')
    pg.locator('#amountForm .primary').tap()
    assert pg.inner_text('#priceError')
    pg.fill('#price','123,45')
    pg.locator('#amountForm .primary').tap()
    assert '453,44' in pg.inner_text('#budget')
    sofa.tap()
    assert '329,99' in pg.inner_text('#budget') and not sofa.count()
    pg.locator('#showOwned').tap()
    assert '€' not in rows.inner_text() and sofa.is_visible()
    pg.reload()
    pg.select_option('#level',index=1)
    tap_sofa(pg)
    pg.locator('#inspector').tap()
    assert not pg.locator('#buyItem').is_checked() and pg.locator('#editPrice').is_hidden()
    pg.locator('#buyItem').tap()
    assert '123,45' in pg.inner_text('#editPrice')
    pg.locator('#cost').tap()
    assert pg.input_value('#priceRoom')=='0' and '453,44' in pg.inner_text('#budget')
    pg.select_option('#priceRoom','1')
    assert '€' not in rows.inner_text()
    rows.locator('[data-buy-index]').first.tap()
    assert '1 Preis fehlt' in pg.inner_text('#budget')
    rows.locator('[data-amount]').first.tap()
    pg.fill('#price','0')
    pg.locator('#amountForm .primary').tap()
    assert '0,00' in pg.inner_text('#budget') and 'fehlt' not in pg.inner_text('#budget')
    pg.select_option('#priceRoom','-1')
    assert '453,44' in pg.inner_text('#budget')
    pg.locator('#closePrices').tap()
    assert not pg.errors,pg.errors
    pg.close()

def interaction(browser):
    pg=page_for(browser,390,844)
    session=pg.context.new_cdp_session(pg)
    def touch(kind,points):
        session.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
    before=pg.evaluate('state()')
    touch('Start',[(135,350),(200,420)])
    touch('Move',[(100,315),(240,460)])
    touch('End',[])
    assert pg.evaluate('planCamera.scale>1.5 && visualViewport.scale===1') and pg.evaluate('state()')==before
    pg.locator('#walk').tap()
    assert pg.evaluate('full && v===2 && !gpu && !c.hidden')
    old=pg.evaluate('[x,z,yaw]')
    pad=pg.locator('[data-key=w]').bounding_box()
    forward=(pad['x']+25,pad['y']+25)
    touch('Start',[forward,(180,340)])
    touch('Move',[forward,(220,330)])
    pg.wait_for_timeout(360)
    touch('End',[])
    new=pg.evaluate('[x,z,yaw]')
    assert new[2]!=old[2] and new[:2]!=old[:2],(old,new)
    pg.locator('#expand').tap()
    pg.locator('#plan').tap()
    assert pg.evaluate('planCamera.scale>1.5')
    pg.locator('#recenter').tap()
    pg.select_option('#level',index=1)
    tap_sofa(pg)
    pg.locator('#turn').tap()
    rotated=pg.evaluate('state()')
    pg.reload()
    assert pg.evaluate('state()')==rotated
    pg.locator('#share').tap()
    pg.locator('#snapshot').tap()
    pg.wait_for_selector('#copyUrl')
    link=pg.input_value('#copyUrl')
    assert '#plan=' in link
    pg.keyboard.press('Escape')
    pg.once('dialog',lambda dialog:dialog.accept())
    pg.evaluate('async hash=>{location.hash=hash;await openLink()}',link.split('#')[1])
    assert pg.evaluate('versions().length===2 && !cloud') and pg.evaluate('state()')==rotated
    pg.evaluate('walk(0)')
    motion(pg)
    assert not pg.errors,pg.errors
    pg.close()

def desktop(browser):
    pg=page_for(browser,1366,850)
    snapshot(pg,'desktop')
    pg.locator('#collapse').click()
    assert not pg.locator('#sidebar').is_visible()
    pg.locator('#inspector').click()
    pg.select_option('#level',index=1)
    pg.locator('#level').blur()
    before=pg.evaluate('state()')
    tap_sofa(pg)
    pg.keyboard.press('r')
    assert pg.evaluate('state()')!=before
    pg.keyboard.press('Control+z')
    assert pg.evaluate('state()')==before
    tap_sofa(pg)
    pg.locator('#label').focus()
    pg.keyboard.press('r')
    assert pg.evaluate('state()')==before
    pg.keyboard.press('Backspace')
    pg.locator('#label').blur()
    pg.evaluate('focus(0)')
    tap_sofa(pg)
    idx=pg.evaluate('selected')
    pg.locator(f'#map [data-i="{idx}"]').click(button='right',force=True)
    assert pg.evaluate("$('objectTools').dataset.context==='yes'")
    pg.locator('#turn').click()
    assert pg.evaluate("$('objectTools').dataset.context==='no'")
    # Round-trip an actual downloaded export without publishing a link.
    saved=pg.evaluate('state()')
    with pg.expect_download() as download:
        pg.evaluate("$('export').click()")
    path=download.value.path()
    assert json.loads(path.read_text())==json.loads(saved)
    pg.evaluate("$('undo').click()")
    pg.once('dialog',lambda dialog:dialog.accept())
    pg.locator('#file').set_input_files(path)
    pg.wait_for_function('saved=>state()===saved',arg=saved)
    pg.reload()
    pg.evaluate('focus(0);movePlan(3)')
    for scale in [75,100]:
        pg.evaluate("""scale=>{window.print=()=>{};$('paper').value=scale;$('print').click()}""",scale)
        pg.emulate_media(media='print')
        length=pg.locator('#printhead div').bounding_box()['width']*25.4/96
        assert abs(length-1000/scale)<.05
        pg.pdf(path=str(OUT/f'print-{scale}.pdf'),prefer_css_page_size=True,print_background=True)
        import fitz
        with fitz.open(OUT/f'print-{scale}.pdf') as pdf:
            assert len(pdf)==1
            bars=[v['rect'] for v in pdf[0].get_drawings() if v['rect'].y0<100 and v['rect'].height<4]
            assert any(abs(b.width*25.4/72-1000/scale)<.15 for b in bars)
        pg.emulate_media(media='screen')
        assert pg.evaluate('planCamera.scale===3')
    assert not pg.errors,pg.errors
    pg.close()

def views(browser):
    pg=page_for(browser,960,760)
    for i in range(-1,7):
        pg.evaluate('i=>focus(i)',i)
        snapshot(pg,'plan-'+str(i),'#stage')
    for high in (False,True):
        pg.evaluate("high=>{focus(-1);$('high').checked=high;overview()}",high)
        snapshot(pg,'3d-'+str(int(high)),'#stage')
    for room in range(7):
        pg.evaluate("i=>walk(i)",room)
        snapshot(pg,'blick-'+str(room),'#stage')
    assert not pg.errors,pg.errors
    pg.close()

def webgl(browser):
    pg=page_for(browser,390,844,True)
    pg.locator('#space').tap()
    pg.wait_for_function('!!gpu', timeout=45000)
    memory=[]
    for i in range(6):
        pg.evaluate("""i=>{$('high').checked=!!(i%2);overview()}""",i)
        pg.wait_for_timeout(150)
        assert pg.evaluate("!$('gl').hidden && c.hidden")
        memory.append(pg.evaluate('gpu.stats()'))
        if i<2:snapshot(pg,'webgl-'+str(i),'#stage')
    assert memory[-2:]==memory[-4:-2],memory
    assert memory[0]['reduced']>0
    pg.evaluate('walk(0)')
    snapshot(pg,'webgl-blick','#stage')
    print('WebGL',pg.evaluate('gpu.stats()'))
    motion(pg)
    assert pg.evaluate('motionScale===1 && !!gpu')
    assert not pg.errors,pg.errors
    pg.close()

def court(browser):
    pg=page_for(browser,390,844)
    pg.evaluate("location.hash='#sporthalle'")
    pg.wait_for_selector('#court[open]')
    for i,expected in enumerate(['40,00','28,00','18,00','13,40','40,00','40,00','40,00']):
        pg.locator('#ctSports button').nth(i).tap()
        pg.locator('#ctExamples button').first.tap()
        assert pg.inner_text('#ctDistance')==expected+' m'
    pg.locator('#ctSports button').nth(2).tap()
    def tap(x,y):
        a,b=pg.evaluate("""([x,y])=>{
          const p=new DOMPoint(x,y).matrixTransform($('ctMap').getScreenCTM())
          return [p.x,p.y]
        }""",[x,y])
        pg.touchscreen.tap(a,b)
    tap(-3,-2)
    tap(3,3)
    assert pg.inner_text('#ctDistance')=='6,00 m'
    pg.tap('#ctMode')
    tap(0,0)
    tap(3,4)
    assert abs(float(pg.inner_text('#ctDistance').split()[0].replace(',','.'))-5)<.1
    pg.tap('#ctLayers')
    pg.locator('#ctSports button').first.tap()
    assert pg.inner_text('#ctSize')=='2 Spielfelder'
    pg.tap('#ctPlus')
    assert pg.evaluate("$('ctMap').viewBox.baseVal.width<40")
    pg.tap('#ctClose')
    pg.wait_for_selector('#court',state='hidden')
    assert not pg.errors,pg.errors
    pg.close()

if __name__=='__main__':
    file=ROOT/'tests'/'views.json'
    record='--record' in sys.argv
    current,failures={},[]
    reference={} if record else json.loads(file.read_text())
    with sync_playwright() as p:
        browser=launch(p)
        for size in [(320,568),(360,740),(375,812),(390,844),(568,320),(844,390)]:
            mobile(browser,*size)
        print('Mobile layouts OK',flush=True)
        court(browser)
        standard(browser)
        prices(browser)
        interaction(browser)
        desktop(browser)
        views(browser)
        webgl(browser)
        browser.close()
    if record:
        file.write_text(json.dumps(current,indent=2)+'\n')
    else:
        assert current.keys()==reference.keys()
        assert not failures,('Ansichten prüfen',failures)
    print(len(current),'Ansichten OK')
