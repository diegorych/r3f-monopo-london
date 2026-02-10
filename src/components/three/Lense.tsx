import { VFC } from 'react';
import { Circle, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';

export const Lense: VFC = () => {
	const texture = useTexture(process.env.PUBLIC_URL + '/assets/textures/lense.png')
	const { aspect } = useThree(({ viewport }) => viewport)

	return (
		<Circle args={[0.23, 50]} position={[0, 0, 0.01]} scale={[1 / aspect, 1, 1]}>
			<meshBasicMaterial map={texture} transparent />
		</Circle>
	)
}
