import {width, depth} from './model.js'

function paint(fn) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  ctx.translate(canvas.width/2, canvas.height/2)
  ctx.scale(canvas.width/width,canvas.height/depth)
  fn(ctx)
  return canvas
}

function rect(ctx, color, x,z,w,d,r) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x-w/2,z-d/2,w,d,r)
  ctx.fill()
}

export function deckMap(keys) {
  return paint(ctx => {
    ctx.fillStyle = '#c4cbd2'
    ctx.fillRect(-4,-3,8,6)
    rect(ctx,'#eef2f5',0,-.674,5.92,2.29,.09)
    rect(ctx,'#404650',0,-.687,5.91,2.28,.09)
    rect(ctx,'#858d97',0,-.675,5.89,2.25,.085)
    rect(ctx,'#e1e6eb',0,1.293,2.51,1.425,.095)
    rect(ctx,'#646b71',0,1.285,2.51,1.425,.095)
    rect(ctx,'#bac2cb',0,1.29,2.47,1.38,.085)
    rect(ctx,'#7f8893',0,2.17,1.44,.24,.1)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const {x,z,w,d,label} of keys) {
      rect(ctx,'#111419',x,z,w+.028,d+.028,.056)
      rect(ctx,'#272b31',x,z,w,d,.05)
      if (label === '_') continue
      ctx.font = '500 ' + (label.length > 1 || d < .3 ? .084 : .119) + 'px Arial'
      ctx.fillStyle = '#fafcff'
      ctx.fillText(label,x,z+.006)
    }
  })
}

export function coverMap() {
  return paint(ctx => {
    const g = ctx.createLinearGradient(-3,-2,3,2)
    g.addColorStop(0,'#dfe5eb')
    g.addColorStop(.52,'#bbc3ce')
    g.addColorStop(1,'#a4aeb9')
    ctx.fillStyle = g
    ctx.fillRect(-4,-3,8,6)
    // Inlaid geometric mark
    ctx.rotate(Math.PI/4)
    for (let i=0;i<4;i++) {
      rect(ctx, ['#525d68','#7b8692','#45505c','#67717c'][i],.124,.124,.213,.213,.042)
      ctx.rotate(Math.PI/2)
    }
  })
}

export function displayMap() {
  return paint(ctx => {
    const bg = ctx.createLinearGradient(-2,-2,2,2)
    bg.addColorStop(0,'#091941')
    bg.addColorStop(.6,'#3b33b6')
    bg.addColorStop(1,'#ff8487')
    ctx.fillStyle = bg
    ctx.fillRect(-4,-3,8,6)
    // Overlapping arcs of light, generated once at texture resolution.
    function arc(x,y,turn,colors) {
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(turn)
      ctx.scale(1,.48)
      const g = ctx.createRadialGradient(0,0,.4,0,0,4)
      colors.forEach(([stop,color]) => g.addColorStop(stop,color))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0,0,4,0,2*Math.PI)
      ctx.fill()
      ctx.restore()
    }
    arc(-1.85,-2.16,-.51,[[0,'#0b244e'],[.7,'#1461d7'],[.94,'#26c8fa'],[1,'#a5fff2']])
    arc(2.4,.51,-.72,[[0,'#3b23a8'],[.62,'#952bdb'],[.9,'#fe6d9d'],[1,'#ffca97']])
    arc(-.86,1.86,-.46,[[0,'#070d39'],[.55,'#1a2caa'],[.88,'#366ffc'],[1,'#61edff']])
    arc(2.86,2.19,-.48,[[0,'#0b1246'],[.74,'#5c22dc'],[1,'#f49aff']])
  })
}
