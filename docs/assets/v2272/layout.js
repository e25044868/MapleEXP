'use strict';
// Close the More menu before opening the existing formula dialog.
document.getElementById('formulaMenu272').onclick=()=>{
 const menu=document.getElementById('menuDrawer');
 if(menu.open)menu.close();
 document.getElementById('formulaDialog').showModal();
};
