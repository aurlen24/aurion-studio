import template from './studio.html?raw'
import model from '../lib/model.js?raw'
export function GET(){
 return new Response(template.replace('<script src="model.js"></script>',()=>'<script>'+model.replace('export {quote,validContact,casesData}','')+'</script>'),{headers:{'content-type':'text/html;charset=UTF-8','cache-control':'no-store'}})
}
