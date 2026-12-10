const KEY='wb_invitacion_temporal';
export function tokenValido(t:string|null|undefined):t is string{return typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);}
export function guardarInvitacion(t:string){if(tokenValido(t))sessionStorage.setItem(KEY,t);}
export function invitacionGuardada(){const t=sessionStorage.getItem(KEY);return tokenValido(t)?t:'';}
export function limpiarInvitacion(){sessionStorage.removeItem(KEY);}
