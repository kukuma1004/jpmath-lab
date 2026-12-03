import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {ring} from '../src/render/Geometry';

describe('rounded table trim leaves its playing aperture open',()=>{
 for(const [width,height,innerW,innerH,radius] of [[2.972,1.702,2.954,1.684,.11],[3.27,1.85,3.23,1.81,.11]]){
  it(`does not cover the cloth with a ${((width-innerW)/2).toFixed(3)}m trim`,()=>{
   const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
   const trim=ring(width,height,innerW,innerH,.005,radius,material);
   trim.position.y=.055;trim.updateMatrixWorld(true);
   const ray=new THREE.Raycaster(new THREE.Vector3(0,2,0),new THREE.Vector3(0,-1,0));
   expect(ray.intersectObject(trim)).toHaveLength(0);
   for(const [x,z]of [[innerW*.3,innerH*.3],[-innerW*.3,-innerH*.3]]){
    ray.ray.origin.set(x,2,z);expect(ray.intersectObject(trim)).toHaveLength(0);
   }
   ray.ray.origin.set(width/2-(width-innerW)/4,2,0);
   expect(ray.intersectObject(trim).length).toBeGreaterThan(0);
   trim.geometry.dispose();material.dispose();
  });
 }
});
