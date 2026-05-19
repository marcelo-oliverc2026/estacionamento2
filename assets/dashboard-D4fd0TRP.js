import{s as l}from"./supabase-B600_vg5.js";import{a as m,m as u,d as p,e as f,h}from"./layout-D17BPQGn.js";import{i as b,f as g,a as v}from"./formatters-BFvWTscO.js";m();x();async function x(){await u(),await d(),document.querySelector("#atualizarDashboard").addEventListener("click",d)}async function d(){try{const a=b(),e=g(),[t,s,r,n,c]=await Promise.all([i("movimentacoes",o=>o.eq("status","aberta")),i("clientes",o=>o.eq("ativo",!0)),i("movimentacoes",o=>o.gte("data_hora_entrada",a).lte("data_hora_entrada",e)),i("movimentacoes",o=>o.gte("data_hora_saida",a).lte("data_hora_saida",e)),l.from("movimentacoes").select("id, data_hora_entrada, status, veiculos(placa, clientes(nome))").order("data_hora_entrada",{ascending:!1}).limit(5)]);if(c.error)throw c.error;_([["Veículos no pátio",t,"truck","bg-purple-600"],["Mensalistas ativos",s,"user-group","bg-green-600"],["Entradas hoje",r,"calendar-days","bg-amber-500"],["Saídas hoje",n,"banknotes","bg-red-600"]]),y(c.data||[]),p()}catch(a){await f("Erro ao carregar dashboard",a.message)}}async function i(a,e){const t=e(l.from(a).select("id",{count:"exact",head:!0})),{count:s,error:r}=await t;if(r)throw r;return s||0}function _(a){document.querySelector("#cardsResumo").innerHTML=a.map(([e,t,s,r])=>`
    <article class="card flex items-center justify-between">
      <div>
        <p class="text-sm font-medium text-slate-500 dark:text-slate-400">${e}</p>
        <strong class="mt-2 block text-3xl font-bold text-slate-900 dark:text-white">${t}</strong>
      </div>
      <span class="rounded-lg ${r} p-3 text-white">${h(s,"h-7 w-7")}</span>
    </article>
  `).join("")}function y(a){const e=document.querySelector("#movimentacoesRecentes");if(!a.length){e.innerHTML='<tr><td colspan="4" class="text-center">Não há movimentações recentes.</td></tr>';return}e.innerHTML=a.map(t=>{var s,r,n;return`
    <tr>
      <td class="font-semibold">${((s=t.veiculos)==null?void 0:s.placa)||"-"}</td>
      <td>${((n=(r=t.veiculos)==null?void 0:r.clientes)==null?void 0:n.nome)||"Avulso"}</td>
      <td>${v(t.data_hora_entrada)}</td>
      <td><span class="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-100">${t.status}</span></td>
    </tr>
  `}).join("")}
