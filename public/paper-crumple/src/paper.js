import * as THREE from "three";

export const PAPER_DESIGNS = [
  { texturePath: "/paper-crumple/campaigns/01-saas-cry.png" },
  { texturePath: "/paper-crumple/campaigns/02-popular-kids.png" },
  { texturePath: "/paper-crumple/campaigns/03-stacy-rumor.png" },
  { texturePath: "/paper-crumple/campaigns/04-solo-founder.png" },
  { texturePath: "/paper-crumple/campaigns/05-tv-ad.png" },
  { texturePath: "/paper-crumple/campaigns/06-future-billboard.png" },
  { texturePath: "/paper-crumple/campaigns/07-cookie-bait.png" },
  { texturePath: "/paper-crumple/campaigns/08-cursed-ad.png" },
  { texturePath: "/paper-crumple/campaigns/09-lasers-aliens.png" },
  { texturePath: "/paper-crumple/campaigns/10-popular-post.png" },
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
  {},
];

const textureLoader = new THREE.TextureLoader();
const campaignTextures = PAPER_DESIGNS.map((design) => {
  if (!design.texturePath) return null;
  const texture = textureLoader.load(design.texturePath);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  return texture;
});

// A physically lit white material turns visibly grey in shadow. This shader
// art-directs the value range instead: most of the sheet stays at true white,
// while opposing folds can only fall to a very pale grey.
const paperMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uPaperTexture: { value: null },
    uHasTexture: { value: 0 },
  },
  vertexShader: `
    varying vec3 vViewNormal;
    varying vec2 vUv;

    void main() {
      vViewNormal = normalize(normalMatrix * normal);
      vUv = vec2(1.0 - uv.x, uv.y);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uPaperTexture;
    uniform float uHasTexture;
    varying vec3 vViewNormal;
    varying vec2 vUv;

    void main() {
      vec3 normal = normalize(vViewNormal);
      if (!gl_FrontFacing) normal = -normal;

      vec3 lightDirection = normalize(vec3(-0.32, 0.72, 0.62));
      float facing = dot(normal, lightDirection);
      float foldLight = smoothstep(-0.45, 0.72, facing);
      float paperWhite = mix(0.90, 1.0, foldLight);
      vec3 paperColor = vec3(paperWhite);

      if (uHasTexture > 0.5) {
        paperColor *= texture2D(uPaperTexture, vUv).rgb;
      }

      gl_FragColor = vec4(paperColor, 1.0);
    }
  `,
  side: THREE.DoubleSide,
});

export function createPaper(animData, designIndex = 0) {
  const { vertexCount, indices, uvs, positions, normals } = animData;
  const geometry = new THREE.BufferGeometry();

  const positionArray = new Float32Array(vertexCount * 3);
  positionArray.set(positions.subarray(0, vertexCount * 3));
  const positionAttr = new THREE.BufferAttribute(positionArray, 3);
  positionAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", positionAttr);

  const normalArray = new Float32Array(vertexCount * 3);
  normalArray.set(normals.subarray(0, vertexCount * 3));
  const normalAttr = new THREE.BufferAttribute(normalArray, 3);
  normalAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("normal", normalAttr);

  geometry.setAttribute(
    "uv",
    new THREE.BufferAttribute(new Float32Array(uvs), 2),
  );
  geometry.setIndex(
    new THREE.BufferAttribute(new Uint16Array(indices), 1),
  );

  return {
    mesh: new THREE.Mesh(geometry, createPaperMaterial(designIndex)),
    positionAttr,
    normalAttr,
  };
}

function createPaperMaterial(designIndex) {
  const material = paperMaterial.clone();
  const texture = campaignTextures[designIndex];
  material.uniforms.uPaperTexture.value = texture;
  material.uniforms.uHasTexture.value = texture ? 1 : 0;
  return material;
}

export function updatePaperFrame(paper, animData, frameIdx) {
  const { vertexCount, frameCount, positions, normals } = animData;
  const len = vertexCount * 3;
  const f0 = Math.floor(frameIdx);
  const t = frameIdx - f0;
  const f1 = (f0 + 1) % frameCount;
  const off0 = f0 * len;
  const off1 = f1 * len;
  const positionArray = paper.positionAttr.array;
  const normalArray = paper.normalAttr.array;

  if (t < 1e-6) {
    positionArray.set(positions.subarray(off0, off0 + len));
    normalArray.set(normals.subarray(off0, off0 + len));
  } else {
    const inverse = 1 - t;
    for (let i = 0; i < len; i += 1) {
      positionArray[i] = positions[off0 + i] * inverse + positions[off1 + i] * t;
      normalArray[i] = normals[off0 + i] * inverse + normals[off1 + i] * t;
    }
  }

  paper.positionAttr.needsUpdate = true;
  paper.normalAttr.needsUpdate = true;
  paper.mesh.geometry.computeBoundingSphere();
  paper.mesh.geometry.computeBoundingBox();
}
