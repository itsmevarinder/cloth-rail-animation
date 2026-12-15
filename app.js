'use strict';

const garments = [
  {id:'camel-coat',name:'The Wool Overcoat',colour:'Camel',category:'Coats',filter:'coats',front:'camel-coat-front.webp',side:'camel-coat-side.webp',length:1,description:'A long, softly structured silhouette with notched lapels and a warm camel finish.'},
  {id:'olive',name:'The Field Overshirt',colour:'Olive',category:'Shackets',filter:'shackets',front:'garment-00.webp',side:'garment-06.webp',hex:'#62623b',length:.82,description:'The original HALVARD overshirt, with a relaxed collar, generous chest pockets and a softly brushed finish.'},
  {id:'sand',name:'The Cropped Peacoat',colour:'Sand',category:'Coats',filter:'coats',front:'sand-peacoat-front.webp',side:'sand-peacoat-side.webp',hex:'#c6b18a',length:.78,description:'A shorter wool silhouette with broad lapels, a double-breasted front and a warm sand finish.'},
  {id:'charcoal-jacket',name:'The Cropped Wool Jacket',colour:'Charcoal',category:'Coats',filter:'coats',front:'charcoal-jacket-front.webp',side:'charcoal-jacket-side.webp',length:.75,description:'A shorter, clean-cut layer with a structured collar, understated pockets and a charcoal finish.'},
  {id:'cream-cardigan',name:'The Shawl Cardigan',colour:'Ivory',category:'Knitwear',filter:'knitwear',front:'cream-cardigan-front.webp',side:'cream-cardigan-side.webp',length:.77,description:'A textured cable knit with a generous shawl collar, wooden-toned buttons and an easy silhouette.'},
  {id:'midnight',name:'The Longline Overcoat',colour:'Midnight',category:'Coats',filter:'coats',front:'midnight-overcoat-front.webp',side:'midnight-overcoat-side.webp',hex:'#253144',length:1,description:'A long, tailored layer with generous lapels, a double-breasted front and a deep midnight finish.'},
  {id:'oxblood',name:'The Field Overshirt',colour:'Oxblood',category:'Shackets',filter:'shackets',front:'garment-03.webp',side:'garment-09.webp',hex:'#762b31',length:.82,description:'A rich oxblood red from the original six-colour overshirt collection.'},
  {id:'graphite',name:'The Leather Bomber',colour:'Graphite',category:'Jackets',filter:'coats',front:'graphite-bomber-front.webp',side:'graphite-bomber-side.webp',hex:'#55595a',length:.72,description:'A waist-length bomber with a clean zip front, ribbed collar and cuffs, and a soft graphite leather finish.'},
  {id:'tobacco',name:'The Field Overshirt',colour:'Tobacco',category:'Shackets',filter:'shackets',front:'garment-05.webp',side:'garment-11.webp',hex:'#a7663d',length:.82,description:'A warm tobacco brown from the original six-colour overshirt collection.'}
];

// Suggested USD prices for this wardrobe concept.
const prices = {'camel-coat':189,'charcoal-jacket':129,'cream-cardigan':109,'sand':129,'midnight':189,'graphite':149};
garments.forEach(garment => {garment.price = prices[garment.id] ?? 89;});
const usd = amount => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(amount);

const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const room = $('#rail');
const viewport = $('#rail-viewport');
const world = $('#rail-world');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hoverCapable = matchMedia('(hover: hover) and (pointer: fine)');
let selected = 4;
let hoverIndex = -1;
let filter = 'all';
let resizeFrame = 0;
let activePointer = null;
let dragged = false;
let dragStartX = 0;
let dragStartScroll = 0;
let lastPointerX = 0;
let dragDistance = 0;

function imagePath(filename) { return 'assets/' + filename; }
function visibleGarments() { return garments.map((garment, index) => ({...garment, index})).filter(garment => filter === 'all' || garment.filter === filter); }
function currentIndex() { return hoverIndex >= 0 ? hoverIndex : selected; }

garments.forEach((garment, index) => {
  const element = document.createElement('div');
  element.className = 'garment';
  element.dataset.id = garment.id;
  element.style.setProperty('--swing', (index % 2 ? -.6 : .65) + 'deg');
  element.style.setProperty('--tag-angle', (index % 2 ? -6 : 5) + 'deg');
  element.innerHTML = '<div class="garment-swing"><img class="garment-image side" src="'+imagePath(garment.side)+'" alt="" width="728" height="1050" draggable="false"><img class="garment-image front" src="'+imagePath(garment.front)+'" alt="" width="728" height="1050" draggable="false"><button class="garment-hit" type="button" aria-label="Explore '+garment.colour+' '+garment.name+'" aria-pressed="false"></button></div>';
  const tag = document.createElement('div');
  tag.className = 'price-tag';
  tag.setAttribute('aria-hidden', 'true');
  tag.innerHTML = '<i class="tag-knot"></i><i class="tag-cord"></i><span class="tag-body"><i class="tag-eyelet"></i><b>'+usd(garment.price)+'</b></span>';
  element.querySelector('.garment-swing').append(tag);
  stage.append(element);
  garment.element = element;
  garment.button = element.querySelector('button');
  garment.button.setAttribute('aria-label', 'Explore '+garment.colour+' '+garment.name+', '+usd(garment.price));
  garment.button.addEventListener('pointerenter', () => {
    if (!hoverCapable.matches || activePointer !== null) return;
    hoverIndex = index;
    updateRail();
  });
  garment.button.addEventListener('focus', () => {
    hoverIndex = index;
    updateRail();
    scrollToGarment(index);
  });
  garment.button.addEventListener('click', event => {
    if (dragged) { event.preventDefault(); return; }
    if (hoverCapable.matches || selected === index) {
      selected = index;
      hoverIndex = -1;
      updateRail();
      openProduct(index);
    } else {
      selected = index;
      hoverIndex = -1;
      updateRail();
      scrollToGarment(index);
    }
  });
});

function updateRail() {
  const visible = visibleGarments();
  const active = currentIndex();
  const mobile = room.clientWidth < 761;
  const contentWidth = mobile && visible.length > 3 ? Math.max(1160, room.clientWidth) : room.clientWidth;
  world.style.width = contentWidth + 'px';
  world.style.minWidth = contentWidth + 'px';
  const height = room.clientHeight;
  const railY = mobile ? Math.min(158, Math.max(142, height * .255)) : Math.min(210, Math.max(145, height * .22));
  room.style.setProperty('--rail-y', Math.round(railY) + 'px');
  const bottomSpace = mobile ? 130 : 100;
  const fullHeight = Math.min(760, height - railY - bottomSpace);
  const baseMargin = mobile && visible.length > 3 ? 60 : Math.max(55, contentWidth * .06);
  const metrics = visible.map(garment => {
    const garmentHeight = fullHeight * garment.length;
    const garmentWidth = garmentHeight * 728 / 1050;
    const visibleWidth = garmentWidth * (garment.index === active ? .96 : .355);
    return {...garment, garmentHeight, garmentWidth, visibleWidth};
  });
  const totalWidth = metrics.reduce((total, garment) => total + garment.visibleWidth, 0);
  const availableWidth = contentWidth - baseMargin * 2;
  const scale = Math.min(1, availableWidth / (totalWidth + Math.max(0, metrics.length - 1) * 10));
  const scaledWidth = totalWidth * scale;
  const gap = metrics.length > 1 ? Math.min(metrics.length < 4 ? 130 : Infinity, Math.max(10, (availableWidth - scaledWidth) / (metrics.length - 1))) : 0;
  const groupWidth = scaledWidth + gap * Math.max(0, metrics.length - 1);
  let cursor = (contentWidth - groupWidth) / 2;
  garments.forEach(garment => {
    const shown = filter === 'all' || garment.filter === filter;
    garment.element.classList.toggle('filtered', !shown);
    garment.element.classList.toggle('is-active', garment === garments[active]);
    garment.button.tabIndex = shown ? 0 : -1;
    garment.button.setAttribute('aria-pressed', String(garment === garments[active]));
    garment.element.inert = !shown;
  });
  metrics.forEach(garment => {
    const width = garment.visibleWidth * scale;
    const element = garments[garment.index].element;
    const center = cursor + width / 2;
    element.style.left = center + 'px';
    element.style.height = (garment.garmentHeight * scale) + 'px';
    element.style.width = (garment.garmentWidth * scale) + 'px';
    cursor += width + gap;
  });
  document.querySelectorAll('.colour-button').forEach(button => button.classList.toggle('active', Number(button.dataset.index) === active));
}

stage.addEventListener('pointerleave', () => {
  if (hoverIndex < 0 || !hoverCapable.matches) return;
  hoverIndex = -1;
  updateRail();
});
stage.addEventListener('focusout', event => {
  if (!stage.contains(event.relatedTarget)) { hoverIndex = -1; updateRail(); }
});

function setFilter(nextFilter) {
  filter = nextFilter;
  hoverIndex = -1;
  const visible = visibleGarments();
  if (!visible.some(garment => garment.index === selected)) selected = visible[0].index;
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.classList.toggle('active', button.dataset.filter === filter);
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  });
  updateRail();
  scrollToGarment(selected);
}

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
$('.wordmark').addEventListener('click', event => {event.preventDefault(); selected = 4; setFilter('all');});

const colours = $('#colour-buttons');
garments.forEach((garment, index) => {
  if (!garment.hex) return;
  const button = document.createElement('button');
  button.className = 'colour-button';
  button.setAttribute('aria-label', 'Show ' + garment.colour + ' ' + garment.name);
  button.dataset.name = garment.colour;
  button.dataset.index = index;
  button.style.setProperty('--swatch', garment.hex);
  button.innerHTML = '<i aria-hidden="true"></i>';
  button.addEventListener('click', () => {selected = index;setFilter('all');});
  colours.append(button);
});

function scrollToGarment(index, instant = false) {
  if (viewport.scrollWidth <= viewport.clientWidth) {viewport.scrollLeft = 0;return;}
  const center = parseFloat(garments[index].element.style.left);
  viewport.scrollTo({left:Math.max(0, center - viewport.clientWidth / 2),behavior:instant || reducedMotion.matches ? 'instant' : 'smooth'});
}

viewport.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const visible = visibleGarments();
  const position = visible.findIndex(garment => garment.index === currentIndex());
  const nextPosition = event.key === 'Home' ? 0 : event.key === 'End' ? visible.length - 1 : (position + (event.key === 'ArrowRight' ? 1 : -1) + visible.length) % visible.length;
  selected = visible[nextPosition].index;
  hoverIndex = -1;
  updateRail();
  garments[selected].button.focus({preventScroll:true});
  scrollToGarment(selected);
});

viewport.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || viewport.scrollWidth <= viewport.clientWidth) return;
  activePointer = event.pointerId;dragged = false;dragDistance = 0;dragStartX = event.clientX;lastPointerX = event.clientX;dragStartScroll = viewport.scrollLeft;
});
viewport.addEventListener('pointermove', event => {
  if (activePointer !== event.pointerId) return;
  dragDistance += Math.abs(event.clientX - lastPointerX);lastPointerX = event.clientX;
  if (dragDistance > 8) {dragged = true;viewport.scrollTo({left:dragStartScroll - (event.clientX - dragStartX),behavior:'instant'});}
});
window.addEventListener('pointerup', () => {activePointer = null;setTimeout(() => {dragged = false;},0);});
window.addEventListener('pointercancel', () => {activePointer = null;dragged = false;});

function openProduct(index) {
  const garment = garments[index];
  $('#product-name').textContent = garment.name;
  $('#product-colour').textContent = garment.colour;
  $('#product-price').textContent = usd(garment.price);
  $('#product-category').textContent = garment.category;
  $('#product-description').textContent = garment.description;
  $('#product-image').src = imagePath(garment.front);
  $('#product-image').alt = garment.colour + ' ' + garment.name + ', front view';
  $('#product-dialog').showModal();
}

$('#explore-edit').addEventListener('click', () => openProduct(selected));
$('#open-bag').addEventListener('click', () => $('#bag-dialog').showModal());
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {if (event.target === dialog) {const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
});

function renderSearch() {
  const query = $('#wardrobe-search').value.toLocaleLowerCase().trim();
  const results = $('#search-results');
  results.replaceChildren();
  const matches = garments.map((garment,index)=>({...garment,index})).filter(garment => (garment.name+' '+garment.colour+' '+garment.category).toLocaleLowerCase().includes(query));
  if (!matches.length) {const message=document.createElement('p');message.className='search-empty';message.textContent='No pieces found. Try a colour or a different layer.';results.append(message);return;}
  matches.forEach(garment => {
    const button=document.createElement('button');button.className='search-result';button.innerHTML='<img src="'+imagePath(garment.front)+'" alt="" width="110" height="135"><b>'+garment.name+'</b><small>'+garment.colour+' · '+garment.category+'</small><span class="search-price">'+usd(garment.price)+'</span>';
    button.addEventListener('click',()=>{$('#search-dialog').close();selected=garment.index;setFilter('all');openProduct(garment.index);});results.append(button);
  });
}
$('#open-search').addEventListener('click',()=>{$('#wardrobe-search').value='';renderSearch();$('#search-dialog').showModal();$('#wardrobe-search').focus();});
$('#wardrobe-search').addEventListener('input',renderSearch);

new ResizeObserver(()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{updateRail();if(room.clientWidth<761)scrollToGarment(selected,true);});}).observe(room);
updateRail();
requestAnimationFrame(()=>scrollToGarment(selected,true));
