import{s}from"./supabase-B600_vg5.js";import{a as i,m as n,g as c,e as d}from"./layout-D17BPQGn.js";i();l();async function l(){await n(),await m()}async function m(){try{const t=await c(),{data:r,error:a}=await s.from("clientes").select("id").eq("user_id",t.user_id).single();if(a)throw a;const{data:o,error:e}=await s.from("veiculos").select("placa, ativo, marcas(nome), modelos(nome)").eq("cliente_id",r.id).order("placa");if(e)throw e;u(o||[])}catch(t){await d("Erro ao carregar seus veículos",t.message)}}function u(t){const r=document.querySelector("#meusVeiculos");if(!t.length){r.innerHTML='<tr><td colspan="4" class="text-center">Você ainda não possui veículos cadastrados.</td></tr>';return}r.innerHTML=t.map(a=>{var o,e;return`
    <tr>
      <td class="font-semibold">${a.placa}</td>
      <td>${((o=a.marcas)==null?void 0:o.nome)||"-"}</td>
      <td>${((e=a.modelos)==null?void 0:e.nome)||"-"}</td>
      <td>${a.ativo?"Ativo":"Inativo"}</td>
    </tr>
  `}).join("")}
