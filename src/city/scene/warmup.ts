import * as THREE from "three";
import { kerbMaterial } from "./Kerbside";
import { forgeMaterials } from "./forge";
import { build, stub } from "./opening";
import { palaceFloorMaterial, palaceMaterial, steamMaterial } from "./palace/material";
import { deckMaterial } from "./platforms/deck";
import { personMaterial } from "./roof/Person";
import { glowing } from "./roof/Ride";
import { roofMaterial } from "./roof/material";
import { clutterMaterial } from "./RoofClutter";
import { screenMaterial } from "./Screens";
import { skyMaterial, starMaterial } from "./Sky";
import { carMaterial, groundMaterial } from "./Streets";
import { glowMaterial, structureMaterial } from "./structures";
import { letterMaterials } from "./TitleSign";
import { towerMaterial } from "./TowerBlocks";
import { signMaterial } from "./WallSigns";

/**
 * Sends the programs to the driver before any geometry is made, the slowest ones first, so both
 * happen at the same time. The materials are kept for as long as the scene lives: they hold the programs.
 * One that is missing here still works; it is only built later.
 */
export function warmUp(gl: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const speck = stub();
  const bare = stub(["position"]);
  const middle = new THREE.Vector3();
  const single = [
    ...[personMaterial(), structureMaterial(), roofMaterial("props"), groundMaterial(), roofMaterial("deck"), roofMaterial("glass"), skyMaterial(), roofMaterial("props", true)],
    ...[palaceMaterial(), palaceMaterial("mirrored"), palaceMaterial("live"), palaceFloorMaterial(), deckMaterial(false, middle), deckMaterial(true, middle)],
    ...[kerbMaterial(), clutterMaterial(), screenMaterial(null), signMaterial(), ...letterMaterials(null, null), glowMaterial(new THREE.Color(), 1), glowing("thrust"), carMaterial()],
  ];
  const forge = forgeMaterials();
  const flat = [steamMaterial(), glowing("trail"), glowing("beam")];
  const towers = [towerMaterial(), towerMaterial(true)].map((m) => new THREE.InstancedMesh(speck, m, 1));
  const stars = new THREE.Points(speck, starMaterial());
  scene.add(stars, ...forge.map((m) => new THREE.Mesh(bare, m)), ...towers, ...single.map((m) => new THREE.Mesh(speck, m)), ...flat.map((m) => new THREE.Mesh(bare, m)));
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const tone = gl.toneMapping;
  gl.toneMapping = THREE.NoToneMapping;
  let gone = false;
  build(gl, scene, new THREE.PerspectiveCamera(), target, () => gone);
  gl.toneMapping = tone;
  return () => {
    gone = true;
    target.dispose();
    speck.dispose();
    bare.dispose();
    towers.forEach((t) => t.dispose());
    for (const m of [...forge, ...flat, ...single, ...towers.map((t) => t.material as THREE.Material), stars.material]) m.dispose();
  };
}
