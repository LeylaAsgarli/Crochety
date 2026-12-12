import { useEffect, useMemo, useState } from 'react'
import Papa from 'papaparse'

const csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSlOl-DYbUBoDp9co8rw5k60bGfuoK4S70hpcIUZ-BEqHOeGpwSdSfu_GYtfNVfcNtsIlw2gC89JQWL/pub?gid=0&single=true&output=csv'

const fallbackProducts = [
 ['Picnic-style Bag','Bags',42,'Mixed garden','granny',1],['Cherrypie Bag','Bags',32,'Dusty rose','bag',1],['Pink Strawberry Tote','Bags',44,'Forest & berry','holiday',1],['Pink Sakura Tote','Bags',46,'Snow & sage','snowbag',1],['Beige Heart Clip','Charms',10,'Cream & beige','keydaisy',0],['Pink Strawberry Clips','Charms',11,'Red & pink','strawberry',0],['Brown Bow Clip','Charms',9,'Brown & cream','leaf',0],['Chocolate Chip Cookie Clip','Charms',13,'Warm brown','snow',1],['Brown Squared Clip','Charms',12,'Chocolate brown','berry',1]
].map((p,i)=>({
  id:i+1,
  name:p[0],
  category:p[1],
  price:p[2],
  color:p[3],
  description:p[3],
  art:p[4],
  season:['Chocolate Chip Cookie Clip','Brown Bow Clip','Beige Heart Clip','Brown Squared Clip','Pink Sakura Tote'].includes(p[0]),
  featured:['Pink Strawberry Tote','Cherrypie Bag','Picnic-style Bag','Pink Strawberry Clips'].includes(p[0]),
  badge:['Chocolate Chip Cookie Clip','Brown Bow Clip','Beige Heart Clip','Brown Squared Clip','Pink Sakura Tote'].includes(p[0])?'NEW SEASON':'',
  newest:i
}))

function normalizeCategory(value){
  const category=String(value??'').trim().toLowerCase()
  if(category==='bags')return 'Bags'
  if(category==='hairclips'||category==='charms')return 'Charms'
  return category?category[0].toUpperCase()+category.slice(1):'Charms'
}

function mapCsvProduct(row,index){
  const name=String(row.name??'').trim()
  const badge=String(row.badge??'').trim()
  const description=String(row.description??'').trim()
  const imageUrl=String(row.image_url??'').trim()
  const price=Number(String(row.price??'').replace(/[^0-9.-]/g,''))
  const featuredNames=['pink strawberry tote','cherrypie bag','picnic style bag','pink strawberry clips']
  const normalizedName=name.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  return {
    id:String(row.id??'').trim()||index+1,
    name,
    price,
    category:normalizeCategory(row.category),
    color:description,
    description,
    badge,
    image_url:imageUrl,
    art:'',
    season:badge.toLowerCase()==='new season',
    featured:featuredNames.includes(normalizedName),
    newest:index
  }
}

function Icon({name,size=20}){const d={bag:'M5 8h14l-1 12H6L5 8ZM8 8V6a4 4 0 018 0v2',arrow:'M5 12h14M13 6l6 6-6 6',close:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',minus:'M5 12h14',trash:'M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13'};return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d[name]}/></svg>}
function Art({product,small=false}){const cls='product-art'+(small?' tiny-art':'');const fileMap={strawberry:'key2.png',check:'smth.png',granny:'bag3.png',bag:'bag4.png',holiday:'bag5.png',snowbag:'smth.png',daisy:'bag5.png',rose:'bag4.png',heart:'key1.png',keydaisy:'key1.png',leaf:'key4.png',snow:'key5.png',ornament:'key2.png',berry:'key3.png'};const src=product.image_url||`/images/bags/${fileMap[product.art]||'smth.png'}`;return <div className={cls}><img className="real-product-image" src={src} alt={product.name} loading="lazy" onError={e=>{e.currentTarget.src='/images/placeholder-product.svg';e.currentTarget.onerror=null}} /></div>}

function Header({page,setPage,count,setOpen,open}){const go=p=>{setPage(p);location.hash='#'+p;scrollTo({top:0,behavior:'smooth'})};return <><header className="topbar"><button className="logo" onClick={()=>go('home')}>Crochety</button><nav><button className={page==='home'?'active':''} onClick={()=>go('home')}>Home</button><button className={page==='shop'?'active':''} onClick={()=>go('shop')}>Shop All</button><button className={page==='about'?'active':''} onClick={()=>go('about')}>About Us</button></nav><span className="dm-badge"><b>✦</b> DM-to-Order Catalogue</span></header><button className="cart-fab" onClick={()=>setOpen(!open)}><Icon name="bag"/><span>Inquiry Cart</span><b>{count}</b></button></>}
function Footer(){return <footer><div className="footer-mark"><span>✿</span><strong>crochety</strong></div><div><h3>Come say hello</h3><div className="socials"><a href="https://instagram.com/crochety.handmade" target="_blank">◎ @crochety.handmade</a><a href="mailto:hello@crochety.shop">✉ hello@crochety.shop</a><a href="#">● Crochety Crafts</a></div></div><p className="footer-note">Browse, build your inquiry cart,<br/>and send us a DM to place your order.</p></footer>}
function Home({products,goShop,add}){const featured=products.filter(p=>p.featured);const seasonal=products.filter(p=>p.season).slice(0,4);return <main><section className="hero"><img className="hero-photo" src="/images/hero/833b9d4e750f95721148172fd74c1f05.jpg" alt="Crocheted bags and handmade crochet pieces" onError={e=>{e.currentTarget.src='/images/placeholder-hero.svg';e.currentTarget.onerror=null}}/><div className="hero-card"><span className="eyebrow">HANDMADE WITH HEART</span><h1>Home to your favourite<br/><em>handmade pieces</em></h1><p>Soft stitches, joyful color, and little things made just for you.</p><button className="primary" onClick={()=>goShop('All Items')}>View Products <Icon name="arrow"/></button></div></section>
<section className="season-section"><div className="section-heading"><div><span className="eyebrow">LIMITED & LOVELY</span><h2>Shop New Season</h2></div><button className="text-link" onClick={()=>goShop('New Season')}>Shop New Season <Icon name="arrow"/></button></div><div className="season-grid">{seasonal.map((p,i)=><article className="season-card" key={p.id}><span className="season-tag">{i%2?'✦ Winter pick':'✿ New Season'}</span><Art product={p}/><h3>{p.name}</h3><div><strong>${p.price}</strong><button onClick={()=>add(p)}><Icon name="plus"/></button></div></article>)}</div></section>
<section className="featured-section"><div className="section-heading"><div><span className="eyebrow">CROCHETY FAVORITES</span><h2>Everyday bestsellers</h2></div></div><div className="featured-grid">{featured.map(p=><article className="product-card" key={p.id}><div className="card-pin">BESTSELLER</div><Art product={p}/><div className="product-info"><span>{p.category}</span><h3>{p.name}</h3><p>{p.color}</p><div className="price-row"><strong>${p.price}</strong><button className="add-button" onClick={()=>add(p)}>Add to bag <Icon name="plus" size={16}/></button></div></div></article>)}</div><button className="outline-button" onClick={()=>goShop('All Items')}>View all pieces <Icon name="arrow"/></button></section>
<section className="how-to"><div className="section-heading"><div><span className="eyebrow">SO SIMPLE</span><h2>How to order</h2></div></div><div className="steps">{[['01','Browse & add','Add your favorite bags or hairclips to your Inquiry Cart.'],['02','Copy the list','Open your cart and click “Copy Order Summary.”'],['03','DM & confirm','Send it to @crochety.handmade to confirm color and payment.']].map(s=><article key={s[0]}><span>{s[0]}</span><b>{s[1]}</b><p>{s[2]}</p></article>)}</div></section></main>}

function Shop({products,filter,setFilter,add}){const [sort,setSort]=useState('Featured');const shown=useMemo(()=>{let list=products.filter(p=>filter==='All Items'||(filter==='New Season'?p.season:filter==='Crochet Bags'?p.category.toLowerCase()==='bags':p.category.toLowerCase()==='charms'));if(sort==='Price: Low to High')list=[...list].sort((a,b)=>a.price-b.price);if(sort==='Price: High to Low')list=[...list].sort((a,b)=>b.price-a.price);if(sort==='Newest Arrivals')list=[...list].sort((a,b)=>b.newest-a.newest);if(sort==='New Season First')list=[...list].sort((a,b)=>Number(b.season)-Number(a.season));return list},[products,filter,sort]);return <main className="shop-page"><div className="shop-heading"><span className="eyebrow">THE FULL COLLECTION</span><h1>Handmade Collection</h1><p>✦ Pick your pieces, copy your inquiry list from the bottom-right cart, and DM us on Instagram to place your order!</p></div><div className="controls"><div className="tabs">{['All Items','New Season','Crochet Bags','Hairclips'].map(t=><button key={t} className={filter===t?'active':''} onClick={()=>setFilter(t)}>{t==='All Items'?`All Items (${products.length})`:t}</button>)}</div><label>Sort By<select value={sort} onChange={e=>setSort(e.target.value)}><option>Featured</option><option>New Season First</option><option>Price: Low to High</option><option>Price: High to Low</option><option>Newest Arrivals</option></select></label></div><div className="catalog-grid">{shown.map(p=><article className="product-card" key={p.id}>{p.season&&<div className="season-badge">{p.badge||'NEW SEASON'}</div>}<Art product={p}/><div className="product-info"><span>{p.category==='Charms'?'Hairclips':p.category}</span><h3>{p.name}</h3><p>{p.color}</p><div className="price-row"><strong>${p.price}</strong><button className="add-button" onClick={()=>add(p)}>Add to Inquiry Cart <Icon name="plus" size={15}/></button></div></div></article>)}</div></main>}

function About({goShop}){return <main className="about-page"><section className="story-section"><div className="story-photo"><div className="portrait"><img className="portrait-photo" src="/images/about/f24874f0d19c25a42617e78e9e8c1249.jpg" alt="Crochety maker at work" onError={e=>{e.currentTarget.src='/images/placeholder-about.svg';e.currentTarget.onerror=null}}/></div><div className="photo-tape"></div><i className="photo-flower">✿</i></div><article className="story-card"><span className="eyebrow">OUR LITTLE STORY</span><h1>Made slowly,<br/><em>with lots of feeling.</em></h1><p>Crochety began with two things I’ve always loved: crochet and art. What started as quiet evenings making tiny pieces for myself slowly became a little collection of colorful bags and charms.</p><p>Alongside my regular life as an illustrator, I spend my free time choosing palettes, sketching shapes, and crocheting each piece stitch by stitch. Every Crochety piece carries that small, happy overlap between craft and illustration.</p><div className="signature">with love, <strong>the maker</strong></div></article></section><section className="values">{[['1','100% Handmade','Stitch-by-Stitch','Every loop is worked by hand.'],['2','Illustrator-Designed','Color Palettes','Color stories with a playful eye.'],['3','Made to Order','with Love','Small batches, made thoughtfully.']].map(v=><article key={v[0]}><span>{v[0]}</span><h3>{v[1]}<br/>{v[2]}</h3><p>{v[3]}</p></article>)}</section><div className="about-cta"><h2>Find the piece that feels like you.</h2><button className="primary" onClick={goShop}>Explore the Collection <Icon name="arrow"/></button></div></main>}

function Drawer({open,setOpen,cart,setCart}){const [copied,setCopied]=useState(false);const total=cart.reduce((n,p)=>n+p.price*p.qty,0);const change=(id,d)=>setCart(v=>v.map(p=>p.id===id?{...p,qty:p.qty+d}:p).filter(p=>p.qty>0));const copy=async()=>{await navigator.clipboard?.writeText(`Crochety Order Inquiry\n${cart.map(p=>`${p.qty} × ${p.name} — $${p.price*p.qty}`).join('\n')}\nEstimated total: $${total}`);setCopied(true);setTimeout(()=>setCopied(false),1800)};return <><div className={`drawer-backdrop ${open?'show':''}`} onClick={()=>setOpen(false)}></div><aside className={`drawer ${open?'open':''}`}><div className="drawer-head"><div><span>YOUR PICKS</span><h2>Inquiry Cart</h2></div><button onClick={()=>setOpen(false)}><Icon name="close"/></button></div>{cart.length===0?<div className="empty-bag"><div>♡</div><h3>Your bag is waiting</h3><p>Add a few handmade favorites to start your inquiry.</p></div>:<><div className="drawer-items">{cart.map(p=><article key={p.id}><div className="tiny-art"><Art product={p} small/></div><div className="drawer-item-info"><h3>{p.name}</h3><p>{p.color}</p><div className="qty"><button onClick={()=>change(p.id,-1)}><Icon name="minus" size={14}/></button><span>{p.qty}</span><button onClick={()=>change(p.id,1)}><Icon name="plus" size={14}/></button></div></div><div className="item-end"><strong>${p.price*p.qty}</strong><button onClick={()=>setCart(v=>v.filter(x=>x.id!==p.id))}><Icon name="trash" size={16}/></button></div></article>)}</div><div className="dm-note"><b>✦ A friendly note</b><p>No online payment needed here! Copy your itemized order below and paste it into our Instagram DMs (@crochety.handmade) so we can confirm availability and arrange your order.</p></div><div className="subtotal"><span>Estimated subtotal</span><strong>${total}</strong></div><button className="copy-button" onClick={copy}>{copied?'Copied! ✓':'Copy Order to Clipboard'}</button><a className="instagram-button" href="https://www.instagram.com/direct/new/" target="_blank">◎ Open Instagram to Send DM</a></>}</aside></>}

export default function App(){
  const initial=location.hash==='#shop'?'shop':location.hash==='#about'?'about':'home'
  const [page,setPage]=useState(initial)
  const [filter,setFilter]=useState('All Items')
  const [products,setProducts]=useState([])
  const [loading,setLoading]=useState(true)
  const [cart,setCart]=useState([])
  const [open,setOpen]=useState(false)

  useEffect(()=>{
    let active=true
    const handleLoadError=error=>{
      console.error('Unable to load the Crochety catalogue CSV.',error)
      if(active){
        setProducts(fallbackProducts)
        setLoading(false)
      }
    }

    Papa.parse(csvUrl,{
      download:true,
      header:true,
      skipEmptyLines:'greedy',
      transformHeader:header=>header.trim().toLowerCase(),
      complete:results=>{
        if(results.errors.length){
          handleLoadError(results.errors)
          return
        }
        const rows=results.data
          .filter(row=>Object.values(row).some(value=>String(value??'').trim()!==''))
          .map(mapCsvProduct)
        if(active){
          setProducts(rows)
          setLoading(false)
        }
      },
      error:handleLoadError
    })

    return()=>{active=false}
  },[])

  const add=p=>{
    setCart(v=>v.some(x=>x.id===p.id)?v.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...v,{...p,qty:1}])
    setOpen(true)
  }
  const goShop=f=>{
    setFilter(f)
    setPage('shop')
    location.hash='#shop'
    scrollTo({top:0,behavior:'smooth'})
  }
  const goAboutShop=()=>goShop('All Items')
  const count=cart.reduce((n,p)=>n+p.qty,0)

  return <>
    <Header page={page} setPage={setPage} count={count} open={open} setOpen={setOpen}/>
    {loading&&<div className="catalog-loading" role="status"><span/>Loading products…</div>}
    {page==='home'&&<Home products={products} goShop={goShop} add={add}/>}
    {page==='shop'&&<Shop products={products} filter={filter} setFilter={setFilter} add={add}/>}
    {page==='about'&&<About goShop={goAboutShop}/>}
    <Footer/>
    <Drawer open={open} setOpen={setOpen} cart={cart} setCart={setCart}/>
  </>
}
