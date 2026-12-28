'use strict';
const $=s=>document.querySelector(s),modal=$('dialog'),panel=$('#body');
const items=[
['Leather Bomber',8990,'Espresso','Oversized fit with dropped shoulders and a gathered hem.'],
['Open Knit Polo',2990,'Ivory','An airy cotton knit with a relaxed open collar.'],
['Satin Slip Dress',4290,'Bordeaux','Bias-cut satin with fine straps and a softly draped neckline.'],
['Boxy Denim Jacket',5490,'Washed blue','Structured denim with contrast stitching and two chest pockets.'],
['Linen Blazer',5990,'Sand','A relaxed single-breasted blazer in textured linen.'],
['Heavyweight Tee',1790,'Charcoal','Dense cotton jersey with a wide sleeve and ribbed neck.'],
['Ribbed Tank',1490,'Black','A close-fitting stretch knit with a high scoop neckline.'],
['Utility Overshirt',3690,'Olive','Midweight cotton twill with oversized patch pockets.']
];
const icons={menu:'<path d="M2 7h20M2 16h20"/>',search:'<circle cx="10" cy="10" r="7.6"/><path d="m16 16 6 6"/>',saved:'<path d="M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z"/>',bag:'<path d="M4 7h16l1 15H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3"/>'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>';
for(const k in icons)$('[data-do="'+k+'"]').insertAdjacentHTML('afterbegin',icon(k));
const money=n=>'₹'+n.toLocaleString('en-IN'),sizes=['XS','S','M','L','XL'],idx=items.map((_,i)=>i);
let saved=[],bag=[],active,chosen,group='All';
try{
 const data=JSON.parse(localStorage.getItem('roven-v1'));
 if(Array.isArray(data?.saved))saved=idx.filter(i=>data.saved.includes(i));
 if(Array.isArray(data?.bag))bag=data.bag.filter(x=>x&&idx.includes(x.i)&&sizes.includes(x.s)&&Number.isInteger(x.q)&&x.q>0&&x.q<=99).slice(0,40);
}catch{}
function update(){
 $('#count').textContent=bag.reduce((a,x)=>a+x.q,0);
 $('header [data-do="saved"]').classList.toggle('on',saved.length>0);
 try{localStorage.setItem('roven-v1',JSON.stringify({saved,bag}))}catch{}
}
const cta=(key,label)=>'<button class="cta" data-do="'+key+'">'+label+'</button>';
function draw(){
 document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group));
 $('#grid').innerHTML=idx.filter(i=>group==='All'||group===(i%2?'Men':'Women')).map(i=>`<article class="card"><button class="product" data-item="${i}"><span class="photo"><img src="${i}.webp" alt="${items[i][2]}"></span>${items[i][0]}<span class="price">${money(items[i][1])}</span></button><button class="heart ${saved.includes(i)?'on':''}" aria-label="Save ${items[i][0]}" aria-pressed="${saved.includes(i)}" data-save="${i}">${icon('saved')}</button></article>`).join('');
}
function openPanel(title,html){
 $('#title').textContent=title;panel.innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0
}
function list(ids){return ids.map(i=>`<div class="line"><button class="line" data-item="${i}"><img alt="" src="${i}.webp"><span>${items[i][0]}<br>${money(items[i][1])}</span></button><button aria-label="Save ${items[i][0]}" class="${saved.includes(i)?'on':''}" data-save="${i}">${icon('saved')}</button></div>`).join('')}
function product(i){
 active=i;chosen=null;
 let [name,price,color,desc]=items[i];
 openPanel(name,`<img class="detail" src="${i}.webp" alt="${color} ${name}"><div class="row"><span>${color}</span>${money(price)}</div><p>${desc}</p>Size<div class="sizes">${sizes.map(s=>'<button data-size="'+s+'">'+s+'</button>').join('')}</div><div role="alert" class="error"></div>${cta('add','Add to bag')}<button class="text" data-save="${i}">${saved.includes(i)?'Remove from wishlist':'Save to wishlist'}</button><details><summary>Size guide</summary>Body chest / bust in cm<br>${sizes.map((s,j)=>s+' · '+(78+8*j+(i%2)*6)+'–'+(85+8*j+(i%2)*6)).join(' / ')}</details><button class="text" data-do="delivery">Shipping & returns</button>`)
}
function showBag(review=false){
 let total=bag.reduce((n,x)=>n+x.q*items[x.i][1],0),fee=total>=3000?0:150;
 openPanel(review?'Review order':'Shopping bag',bag.length?bag.map(({i,s,q},j)=>`<div class="line"><img src="${i}.webp" alt=""><div>${items[i][0]} · ${s}<br>${money(items[i][1]*q)}${review?' · Qty '+q:`<div class="qty"><button aria-label="Decrease" data-minus="${j}">−</button>${q}<button aria-label="Increase" data-plus="${j}" ${q===99?'disabled':''}>+</button><button data-remove="${j}">Remove</button></div>`}</div></div>`).join('')+`<div class="row">Subtotal <span>${money(total)}</span></div><div class="row">Standard shipping <span>${fee?money(fee):'Free'}</span></div><strong class="row">Total <span>${money(total+fee)}</span></strong>`+(review?'<p>Demo only. No payment, delivery or real order.</p>'+cta('finish','Place demo order')+cta('bag','Edit bag'):cta('checkout','Checkout')+cta('close','Continue shopping')):'Your bag is empty.'+cta('shop','Shop collection'))
}
const actions={
 menu:()=>openPanel('Explore',['All','Women','Men'].map(g=>'<button class="line" data-group="'+g+'">'+(g==='All'?'New In':g)+'</button>').join('')),
 search(){openPanel('Search','<input type="search" placeholder="Search pieces or colours" aria-label="Search collection" maxlength="80"><div id="results"></div>');let input=$('input');input.oninput=()=>{$('#results').innerHTML=list(idx.filter(i=>(items[i][0]+' '+items[i][2]).toLowerCase().includes(input.value.trim().toLowerCase())))||'<p>No matches. Try denim or olive.</p>'};input.oninput();input.focus()},
 saved:()=>openPanel('Wishlist',list(saved)||'Your wishlist is empty.'+cta('shop','Shop collection')),
 bag:()=>showBag(),checkout:()=>showBag(true),
 add(){if(!chosen){$('.error').textContent='Please choose a size.';return}
 let x=bag.find(x=>x.i===active&&x.s===chosen);
 if(x&&x.q>=99){$('.error').textContent='Maximum quantity reached.';return}
 if(x)x.q++;else bag.push({i:active,s:chosen,q:1});update();showBag()},
 finish(){bag=[];update();openPanel('Demo complete','Your sample checkout is complete. No payment was taken or order sent.'+cta('shop','Back to collection'))},
 about:()=>openPanel('Our studio','ROVEN is a concept label for everyday dressing. The autumn collection pairs washed denim and worn leather with soft knits and fluid satin.<p>This is a demonstration store. Products and prices are illustrative.</p>'+cta('shop','Explore collection')),
 delivery:()=>openPanel('Shipping & returns','Sample store policy<p>Standard delivery across India takes 4–7 business days. Shipping is ₹150, or free for orders of ₹3,000 and above.</p><p>Unworn pieces with tags may be returned within 14 days of delivery.</p>This demo does not ship products.'),
 close:()=>modal.close(),shop:()=>selectGroup('All')
};
function selectGroup(g){modal.close();group=g;draw();$('#shop').scrollIntoView()}
document.addEventListener('click',e=>{
 if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close();
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.do)actions[d.do]();
 if(d.group)selectGroup(d.group);
 if(d.item)product(+d.item);
 if(d.size){chosen=d.size;$('.error').textContent='';document.querySelectorAll('[data-size]').forEach(el=>el.setAttribute('aria-pressed',el===b))}
 if(d.save){
 let i=+d.save;saved=saved.includes(i)?saved.filter(n=>n!==i):[...saved,i];update();
 const card=$('#grid [data-save="'+i+'"]');if(card){card.classList.toggle('on',saved.includes(i));card.setAttribute('aria-pressed',saved.includes(i))}
 if(modal.open){if($('#title').textContent==='Wishlist')actions.saved();else if($('#results'))b.classList.toggle('on',saved.includes(i));else b.textContent=saved.includes(i)?'Remove from wishlist':'Save to wishlist'}
 }
 if(d.plus||d.minus||d.remove){let j=+(d.plus||d.minus||d.remove);if(d.remove||d.minus&&bag[j].q===1)bag.splice(j,1);else bag[j].q+=d.plus?1:-1;update();showBag()}
});
draw();update();
