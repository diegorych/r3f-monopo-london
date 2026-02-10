import { VFC, useRef } from 'react';
import * as THREE from 'three';
import { Plane } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { cnoise21 } from '../../modules/glsl/noise';

const REVEAL_DURATION = 2;
const REVEAL_EASING = (t: number) => 1 - Math.pow(1 - t, 2); // ease-out quad

export const Background: VFC = () => {
	const startTime = useRef<number | null>(null);
	const shader: THREE.Shader = {
		uniforms: {
			u_time: { value: 0 },
			u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
			u_aspect: { value: 1 },
			u_revealProgress: { value: 0 }
		},
		vertexShader,
		fragmentShader
	}

	const target = new THREE.Vector2(0.5, 0.5)
	useFrame(({ mouse, size, clock }) => {
		const elapsed = clock.getElapsedTime();
		if (startTime.current === null) startTime.current = elapsed;
		const sinceStart = elapsed - startTime.current;
		// Animación de entrada: de 0 a 1 en REVEAL_DURATION segundos
		const t = Math.min(1, sinceStart / REVEAL_DURATION);
		shader.uniforms.u_revealProgress.value = REVEAL_EASING(t);

		shader.uniforms.u_time.value += 0.012
		target.set((mouse.x + 1) * 0.5, (mouse.y + 1) * 0.5)
		shader.uniforms.u_mouse.value.lerp(target, 0.03)
		shader.uniforms.u_aspect.value = size.width / size.height
	})

	return (
		<Plane args={[2, 2]}>
			<shaderMaterial args={[shader]} />
		</Plane>
	)
}

const vertexShader = `
varying vec2 v_uv;

void main() {
  v_uv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`

const fragmentShader = `
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_aspect;
uniform float u_revealProgress;
varying vec2 v_uv;

${cnoise21}

float random(vec2 p) {
  vec2 k1 = vec2(23.14069263277926, 2.665144142690225);
  return fract(cos(dot(p, k1)) * 12345.6789);
}

// Paleta: #C84425 (rojo), #E38B30 (naranja), #329CBB (azul)
const vec3 nearBlack = vec3(0.03, 0.03, 0.05);
const vec3 colorRed = vec3(0.784, 0.267, 0.145);   // #C84425
const vec3 colorOrange = vec3(0.890, 0.545, 0.188); // #E38B30
const vec3 colorBlue = vec3(0.196, 0.612, 0.733);   // #329CBB

void main() {
  // Múltiples capas de ruido con distintas escalas y velocidad = flujo orgánico
  vec2 uv = v_uv - 0.5;
  float t = u_time;

  vec2 flow1 = vec2(t * 0.15, t * 0.08);
  vec2 flow2 = vec2(t * -0.1, t * 0.12);
  vec2 flow3 = vec2(t * 0.07, t * -0.05);

  float n1 = cnoise21(uv * 2.0 + flow1);
  float n2 = cnoise21(uv * 3.5 + flow2) * 0.6;
  float n3 = cnoise21(uv * 1.2 + flow3) * 0.8;

  // Influencia sutil del mouse (centro por defecto)
  vec2 noiseMouse = (u_mouse - 0.5) * 2.0;
  float nMouse = cnoise21(uv * 1.5 + noiseMouse * 0.5) * 0.4;

  float n = (n1 + n2 + n3) * 0.35 + 0.5 + nMouse * 0.15;
  n = clamp(n, 0.0, 1.0);
  // Elevar el mínimo para evitar manchas negras profundas
  n = mix(0.45, n, 0.85);

  // Textura de noise sobre el gradiente: varias frecuencias para sensación orgánica
  float texNoise = cnoise21(uv * 8.0 + flow1);
  texNoise += cnoise21(uv * 18.0 + flow2) * 0.5;
  texNoise += cnoise21(uv * 4.0 + flow3) * 0.7;
  texNoise = texNoise * 0.2 + 0.5; // normalizar ~0..1, amplitud suave

  // Gradiente con los tres colores de marca - umbrales más bajos para evitar negros
  vec3 gradient = mix(nearBlack, colorRed, smoothstep(0.05, 0.35, n));
  gradient = mix(gradient, colorOrange, smoothstep(0.25, 0.55, n));
  gradient = mix(gradient, colorBlue, smoothstep(0.4, 0.8, n));

  // Aplicar textura noise al gradiente (más sutil para reducir manchas)
  float textureAmount = 0.04;
  gradient += (texNoise - 0.5) * textureAmount;

  // Otra textura: ondulación suave (tipo tela/luz), escala grande y lenta - menos contraste
  float wave = sin(v_uv.x * 12.0 + t * 0.2) * sin(v_uv.y * 10.0 - t * 0.15);
  wave += sin((v_uv.x + v_uv.y) * 8.0 + t * 0.1) * 0.5;
  wave = wave * 0.5 + 0.5;
  gradient += (wave - 0.5) * 0.03;
  // Piso mínimo de brillo para evitar manchas negras
  gradient = max(gradient, vec3(0.08, 0.06, 0.09));
  gradient = clamp(gradient, 0.0, 1.0);

  // Blob siempre centrado; el cursor solo aporta un offset y deformación muy sutiles (con delay vía u_mouse)
  vec2 p = vec2(v_uv.x * u_aspect, v_uv.y);
  vec2 center = vec2(0.5 * u_aspect, 0.5);
  vec2 blobMouseOffset = (u_mouse - 0.5) * 0.22;
  vec2 m = center + vec2(blobMouseOffset.x * u_aspect, blobMouseOffset.y);
  vec2 local = p - m;
  float dist = length(local);
  float angle = atan(local.y, local.x);

  // “Respiración” del blob: el tamaño base pulsa suavemente (área más grande)
  float breathe = 1.0 + 0.06 * sin(t * 0.7);
  float baseRadius = 0.52 * breathe;

  // Contorno suave: variación lenta + influencia sutil del cursor en la forma (con delay)
  float mouseShape = (u_mouse.x - 0.5) * 0.3 + (u_mouse.y - 0.5) * 0.2;
  float blobN1 = cnoise21(vec2(angle * 0.4, t * 0.15));
  float blobN2 = cnoise21(vec2(angle * 0.25, t * 0.1)) * 0.5;
  float shape = 0.5 + 0.5 * (blobN1 + blobN2) + mouseShape * 0.04;
  float radiusEdge = baseRadius * (0.92 + 0.08 * shape);

  // Animación de entrada: el gradiente se expande desde el centro (u_revealProgress 0 -> 1)
  float radiusReveal = max(radiusEdge * u_revealProgress, 0.001);
  float inOut = dist / radiusReveal;
  float reveal = exp(-inOut * inOut * 1.8);

  vec3 color = mix(nearBlack, gradient, reveal);

  // Grano / film grain: un poco menos
  float grain = (random(v_uv + t * 0.1) - 0.5);
  color += grain * (0.018 + 0.032 * reveal);

  gl_FragColor = vec4(color, 1.0);
}
`
