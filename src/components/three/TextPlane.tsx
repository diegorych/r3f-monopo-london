import { useEffect, useState, VFC } from 'react';
import { Plane } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Drawer, type TextLine } from './drawer';

type TextPlaneProps = {
	lines: TextLine[];
};

export const TextPlane: VFC<TextPlaneProps> = ({ lines }) => {
	const [drawer, setDrawer] = useState<Drawer | null>(null);
	const { aspect } = useThree(({ viewport }) => viewport);

	useEffect(() => {
		const base = process.env.PUBLIC_URL || '';
		const fontUrl = `${base}/assets/fonts/ClashDisplay-Variable.ttf`;

		const loadFonts = async () => {
			const clash = new FontFace('Clash Display', `url(${fontUrl})`);
			await clash.load();
			document.fonts.add(clash);
			await document.fonts.ready;
			const dpr = Math.min(window.devicePixelRatio || 1, 3);
			const d = new Drawer(lines, dpr);
			d.draw();
			d.texture.needsUpdate = true;
			setDrawer(d);
		};

		loadFonts();
	}, [lines]);

	if (!drawer) return null;

	return (
		<Plane
			args={[2.6, 2.6 / drawer.aspect]}
			scale={[1 / aspect, 1, 1]}>
			<meshBasicMaterial map={drawer.texture} transparent />
		</Plane>
	);
};
