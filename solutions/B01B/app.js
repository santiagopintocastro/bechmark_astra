'use strict'
async function init(){
  const source=new Image()
  source.src='character.png'
  await source.decode()
  const staging=document.createElement('canvas')
  staging.width=source.naturalWidth
  staging.height=source.naturalHeight
  const pixels=staging.getContext('2d')
  pixels.drawImage(source,0,0)
  const parts=buildRig(pixels.getImageData(0,0,staging.width,staging.height).data)
  const context=document.querySelector('canvas').getContext('2d')
  const frame=context.createImageData(W,H)
  const shadow=document.querySelector('.shadow')
  const contacts=document.querySelectorAll('.contact')
  const button=document.querySelector('button')
  function render(time){
    const flight=drawRig(parts,time,frame.data)
    context.putImageData(frame,0,0)
    shadow.style.transform='scale('+(1-.27*flight)+')'
    shadow.style.opacity=1-.55*flight
    for(const contact of contacts)contact.style.opacity=1-smooth(0,.29,flight)
  }
  render(0)
  button.disabled=false
  button.addEventListener('click',()=>{
    if(button.disabled)return
    button.disabled=true
    const start=performance.now()
    function step(now){
      const seconds=Math.max(0,(now-start)/1000)
      if(seconds<duration){
        render(seconds)
        requestAnimationFrame(step)
      }else{
        render(0)
        button.disabled=false
      }
    }
    requestAnimationFrame(step)
  })
}
init().catch(error=>{
  console.error(error)
  document.querySelector('#error').textContent='Abre la aplicación desde un servidor HTTP local. Consulta README.md.'
})
