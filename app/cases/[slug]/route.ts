import {casesData} from '../../../lib/model.js'
export function GET(req:Request){
 const url=new URL(req.url)
 const key=url.pathname.split('/').filter(Boolean).pop()
 const aliases:Record<string,string>={kubrik:'kubrik-barbershop',konstanta:'konstanta-dental'}
 const slug=key && (aliases[key]||key)
 const available=casesData.some(c=>c[1]===slug+'-top.webp')
 return new Response(null,{status:302,headers:{location:'/'+url.search+(available?'#case/'+slug:'#cases')}})
}
