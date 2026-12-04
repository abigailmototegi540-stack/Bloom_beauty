export function allowedOrigin(req){
 const origin=req.get('origin');
 const allowed=new Set([process.env.APP_ORIGIN||'http://localhost:5173']);
 if(process.env.NODE_ENV!=='production'&&process.env.CODESPACE_NAME){
 const name=process.env.CODESPACE_NAME;
 const domain=process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN||'app.github.dev';
 allowed.add('https://'+name+'-5173.'+domain);
 allowed.add('https://'+name+'-5173.app.github.dev');
 }
 return allowed.has(origin);
}
