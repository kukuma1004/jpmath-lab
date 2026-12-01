import * as THREE from 'three'

const weather = [
  [0xf5d4a0, .34, .45, .055], [0xe4faff, .81, .78, .11],
  [0xffa338, .90, -1.15, .10], [0xc9a664, .70, .65, .092],
  [0xd9eff5, .38, 1.70, .078], [0xffe8b2, .45, .22, .070],
  [0xe8ab78, .54, .35, .096], [0xd79aff, .63, -.50, .085],
]

export function chapterAtmosphere(index, random) {
  const [tint, opacity, fall, size] = weather[index]
  const points = new Float32Array(160*3)
  for(let i=0;i<points.length;i+=3) {
    points[i]=(random()-.5)*30
    points[i+1]=random()*11
    points[i+2]=random()*55
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.BufferAttribute(points,3))
  const material = new THREE.ShaderMaterial({
    uniforms: {
      clock: {value:0}, distance: {value:0}, tint: {value:new THREE.Color(tint)},
      opacity: {value:opacity}, fall: {value:fall}, size: {value:size},
    },
    transparent:true, depthWrite:false,
    vertexShader:`
      uniform float clock, distance, fall, size;
      varying float fade;
      void main() {
        vec3 p=position;
        p.x+=sin(p.y+p.z*.22+clock*.58)*.65;
        p.y=mod(p.y-clock*fall,11.);
        p.z=mod(p.z+distance*.68,55.)-48.;
        fade=smoothstep(0.,1.3,p.y)*(1.-smoothstep(9.5,11.,p.y));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(size*450./max(-eye.z,1.),1.,5.);
      }`,
    fragmentShader:`
      uniform vec3 tint; uniform float opacity; varying float fade;
      void main() {
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(tint,(1.-smoothstep(.13,.5,r))*opacity*fade);
        #include <colorspace_fragment>
      }`,
  })
  const cloud = new THREE.Points(geometry,material)
  cloud.frustumCulled=false
  return cloud
}
