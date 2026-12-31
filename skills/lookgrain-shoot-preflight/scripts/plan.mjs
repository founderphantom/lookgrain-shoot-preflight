// This pure function is also embedded in the n8n workflow. It makes no requests.
export function planProducts(rows) {
  const specs = {
    knit: {views:['front','detail'], category:'knitwear', preferences:['knit structure','neckline','hem']},
    sweatshirt: {views:['front','detail','back'], preferences:['sweatshirt','back view','crew neck']},
    bag: {views:['front','detail','worn'], category:'accessories', preferences:['handbag','clasp','strap']},
    shoe: {views:['side','detail','worn'], category:'footwear', preferences:['footwear','lacing','side profile']}
  };
  const rear = ['full look','ig-DgxoasFoAW9-2','Face the rear squarely. Match the front camera height and keep both shoulders visible.','Check the rear artwork, neckline and hem against a real back photo.'];
  const shots = {
    knit:{
      front:['full look','ig-DVd19aWClRL-0','In soft window light, turn the chest to camera with arms clear of the hem.','Check the neckline shape and both sleeve lengths.'],
      detail:['material detail','ig-DgsRybTkT03-7','Place the neck edge across the upper third. Lower the crop to show where the stitches change.','Check the direction of the rib and stitch spacing.'],
      back:rear
    },
    sweatshirt:{
      front:['full look','ig-DfZ4TI4mz6U-0','Hold a level front view with both shoulder seams and the full hem visible.','Check the scale and location of the front graphic.'],
      detail:['material detail','ig-Df0FIHxFW_s-3','Skim light across the chest at a shallow angle. Focus on one edge of the artwork.','Do not turn a print into embroidery or an appliqué into a flat print.'],
      back:rear
    },
    bag:{
      front:['product hero','ig-DfFfYEmCHEp-0','Set the bag upright on a plain surface. Show both lower corners and the handle attachment points.','Trace the flap and count the handles.'],
      detail:['accessory detail','ig-DfH3WpCEfvE-1','Come in just above the opening. Keep the fastening and the pocket edge in the same frame.','Count visible pulls and clips. Never add a snap to a hidden closure.'],
      worn:['full look','ig-Dg-V6CHkxJP-2','Leave space between the elbow and bag. Show where the strap sits and keep the full bag visible.','Check strap width, drop and bag scale against an approved worn view.']
    },
    shoe:{
      side:['product hero','ig-Dg-g-gygsu2-0','Place the shoe on a contrasting surface at sole height. Include heel and toe in profile.','Match sole thickness, toe angle and visible marks.'],
      detail:['material detail','ig-DgNl4P8Ete4-1','Look straight down over the laces and keep the toe box in focus.','Compare eyelet count, lace path and the upper texture.'],
      worn:['full look','ig-DePGhdwjtYE-0','Use an ankle-height camera for a small heel lift with the forefoot planted.','Review heel shape and foot contact. Stop if motion requires an unseen outsole.'],
      sole:['product hero',null,'Obtain a straight, evenly lit view of the full tread before planning this cut.','Compare every groove against an approved underside image. A profile cannot establish tread.']
    }
  };
  const tokens = x => {
    const a = typeof x === 'string' ? x.split(',') : x;
    if (!Array.isArray(a) || a.some(v=>typeof v !== 'string')) return null;
    return [...new Set(a.map(v=>v.trim().toLowerCase()).filter(Boolean))];
  };
  if (!Array.isArray(rows) || !rows.length || rows.length>250) throw new Error('Supply 1 to 250 catalogue rows.');
  const ids = rows.map(x=>typeof x?.sku==='string'?x.sku.trim():'');
  const counts=new Map();
  for (const s of ids) counts.set(s.toLowerCase(),(counts.get(s.toLowerCase())||0)+1);
  return rows.flatMap((row,index)=>{
    const sku=ids[index], kind=String(row?.kind||'').trim().toLowerCase();
    const safe=/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$/.test(sku);
    const base={row:index+1,sku:safe?sku:'row-'+(index+1),kind:Object.hasOwn(specs,kind)?kind:'unknown'};
    const stop=issue=>[{...base,view:'',status:'FIX INPUT',issue,direction:'',check:'',framing:'',role:'',studio_args:''}];
    if (!safe) return stop('Use a short product code starting with a letter or number. Only letters, numbers, periods, hyphens and underscores are allowed.');
    if (counts.get(sku.toLowerCase())!==1) return stop('Duplicate product code. Give each colour or variant its own code.');
    if (base.kind==='unknown') return stop('Choose knit, sweatshirt, bag or shoe.');
    const cfg=specs[kind], available=tokens(row.evidence??[]);
    const wanted=row.views===undefined||row.views===null||row.views===''?cfg.views:tokens(row.views);
    const valid=Object.keys(shots[kind]);
    if (!available || !wanted?.length || [...available,...wanted].some(x=>!valid.includes(x))) return stop('Check the view names. Supported for this product are '+valid.join(', ')+'.');
    const supported=wanted.filter(v=>available.includes(v) && shots[kind][v][1]);
    const required={media_type:'photo',product_prominence:'prominent'};
    if (cfg.category) required.garment_category=cfg.category;
    const roles=[...new Set(supported.map(v=>shots[kind][v][0]))];
    const args=JSON.stringify({required,preferences:cfg.preferences,roles,limit:12});
    return wanted.map(v=>{
      const [role,id,direction,check]=shots[kind][v];
      const status=!available.includes(v)?'HOLD PHOTO':!id?'HOLD REFERENCE':'REVIEW';
      const issue=status==='HOLD PHOTO'?'Request an approved '+v+' photo for this product.':status==='HOLD REFERENCE'?'No suitable framing study in this starter set. Source and verify one separately.':'Confirm the view and product details before use.';
      return {...base,view:v,status,issue,direction:status==='REVIEW'?direction:'',check,
        framing:status==='REVIEW'?'https://lookgrain.com/references/'+id:'',role,
        studio_args:v===supported[0]?args:''};
    });
  });
}

// Local command line. Only the supplied JSON file is read. Output goes to stdout.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export function csv(records) {
  const keys=Object.keys(records[0]);
  const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
  return [keys.join(','),...records.map(r=>keys.map(k=>quote(r[k])).join(','))].join('\r\n')+'\r\n';
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  try {
    const file=process.argv[2], mode=process.argv[3]||'--csv';
    if (!file||!['--json','--csv'].includes(mode)) throw Error('Usage: node plan.mjs input.json [--json|--csv]');
    const input=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
    const result=planProducts(input);
    process.stdout.write(mode==='--json'?JSON.stringify(result,null,2)+'\n':csv(result));
  } catch (e) {
    console.error(e instanceof SyntaxError?'Expected a JSON array. Check the input file.':e.message);
    process.exitCode=1;
  }
}
