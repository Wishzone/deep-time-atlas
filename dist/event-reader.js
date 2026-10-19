/* One detail view, docked beside the timeline or presented as a native modal sheet. */
(() => {
  'use strict';
  class EventReader {
    constructor({onClose}) {
      this.panel=document.getElementById('event-reader');
      this.dock=document.getElementById('event-reader-dock');
      this.dialog=document.getElementById('event-reader-dialog');
      this.workspace=document.getElementById('explorer-workspace');
      this.opener=document.getElementById('open-event-reader');
      this.scroller=document.getElementById('reader-scroll');
      this.wide=matchMedia('(min-width: 1100px)');
      this.desktopOpen=true;this.currentId=null;this.onClose=onClose;this.returnTarget=null;
      this.opener.onclick=()=>this.open();
      document.getElementById('close-event-reader').onclick=()=>this.close();
      this.dialog.addEventListener('cancel',event=>{event.preventDefault();this.close();});
      this.dialog.addEventListener('click',event=>{
        if(event.target!==this.dialog)return;
        const r=this.dialog.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)this.close();
      });
      this.wide.addEventListener('change',()=>this.mount());
      this.mount();
    }
    mount(){
      const wasModal=this.dialog.open;
      if(wasModal)this.dialog.close();
      (this.wide.matches?this.dock:this.dialog).append(this.panel);
      if(wasModal&&this.wide.matches)this.desktopOpen=true;
      this.sync();
      if(wasModal&&this.wide.matches)this.focusTitle();
    }
    sync(){
      const docked=this.wide.matches&&this.desktopOpen;
      this.dock.hidden=!docked;
      this.workspace.classList.toggle('reader-visible',docked);
      this.opener.setAttribute('aria-expanded',String(docked||this.dialog.open));
    }
    refresh(id){
      if(id!==this.currentId)this.scroller.scrollTop=0;
      this.currentId=id;
    }
    focusTitle(){(document.getElementById('reader-event-title')||this.panel.querySelector('#event-feature')).focus({preventScroll:true});}
    open({focus=true}={}){
      const active=document.activeElement;
      if(!this.dialog.open&&!this.panel.contains(active))this.returnTarget=active===document.body?null:active;
      if(this.wide.matches)this.desktopOpen=true;
      else if(!this.dialog.open)this.dialog.showModal();
      this.sync();
      if(this.wide.matches){
        const rect=this.panel.getBoundingClientRect();
        if(rect.top>32||rect.bottom<100)this.workspace.scrollIntoView({block:'start',behavior:'instant'});
      }
      if(focus)this.focusTitle();
    }
    close(){
      this.onClose();
      if(this.dialog.open)this.dialog.close();
      if(this.wide.matches)this.desktopOpen=false;
      this.sync();
      const target=this.returnTarget;
      if(target?.isConnected&&!this.panel.contains(target))target.focus({preventScroll:true});
      else document.getElementById('time-map-stage').focus({preventScroll:true});
    }
  }
  window.EventReader=EventReader;
})();
