import{s as v}from"./supabase-B600_vg5.js";import{a as y,m as h,e as P}from"./layout-D17BPQGn.js";import{a as q}from"./formatters-BFvWTscO.js";const c=10;let e=1,i=1;y();S();async function S(){await h(),await d(),document.querySelector("#atualizarPatio").addEventListener("click",d),document.querySelector("#paginaAnterior").addEventListener("click",()=>f(-1)),document.querySelector("#proximaPagina").addEventListener("click",()=>f(1))}async function d(){try{const a=(e-1)*c,n=a+c-1,{data:t,error:o,count:r}=await v.from("movimentacoes").select("id, data_hora_entrada, veiculos(placa, tipo_cliente, marcas(nome), modelos(nome), clientes(nome))",{count:"exact"}).eq("status","aberta").order("data_hora_entrada",{ascending:!0}).range(a,n);if(o)throw o;i=Math.max(1,Math.ceil((r||0)/c)),_(t||[]),$()}catch(a){await P("Erro ao carregar pátio",a.message)}}function _(a){const n=document.querySelector("#tabelaPatio");if(!a.length){n.innerHTML='<tr><td colspan="6" class="text-center">Não há veículos no pátio.</td></tr>';return}n.innerHTML=a.map(t=>{var o,r,s,l,u,m,p,g;return`
    <tr>
      <td class="font-semibold">${((o=t.veiculos)==null?void 0:o.placa)||"-"}</td>
      <td>${((s=(r=t.veiculos)==null?void 0:r.marcas)==null?void 0:s.nome)||"-"}</td>
      <td>${((u=(l=t.veiculos)==null?void 0:l.modelos)==null?void 0:u.nome)||"-"}</td>
      <td>${((p=(m=t.veiculos)==null?void 0:m.clientes)==null?void 0:p.nome)||"Avulso"}</td>
      <td>${((g=t.veiculos)==null?void 0:g.tipo_cliente)||"-"}</td>
      <td>${q(t.data_hora_entrada)}</td>
    </tr>
  `}).join("")}function $(){document.querySelector("#infoPagina").textContent=`Página ${e} de ${i}`,document.querySelector("#paginaAnterior").disabled=e<=1,document.querySelector("#proximaPagina").disabled=e>=i}async function f(a){e=Math.min(i,Math.max(1,e+a)),await d()}
