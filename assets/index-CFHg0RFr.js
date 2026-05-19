import{s}from"./supabase-B600_vg5.js";i();async function i(){const{data:a}=await s.auth.getSession();window.location.href=a.session?"pages/dashboard.html":"login.html"}
