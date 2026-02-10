import React, { useEffect, useState, VFC } from 'react';
import { css, keyframes } from '@emotion/css';

const slideUp = keyframes`
	from {
		opacity: 0;
		transform: translateY(40px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
`;

export const TitleOverlay: VFC = () => {
	const [clashLoaded, setClashLoaded] = useState(false);

	useEffect(() => {
		const base = process.env.PUBLIC_URL || '';
		const fontUrl = `${base}/assets/fonts/ClashDisplay-Variable.ttf`;
		const clash = new FontFace('Clash Display', `url(${fontUrl})`);
		clash.load()
			.then(() => {
				document.fonts.add(clash);
				setClashLoaded(true);
			})
			.catch(() => setClashLoaded(true));
	}, []);

	return (
		<div className={styles.overlay} aria-hidden>
			<h1 className={styles.title}>
				<span className={styles.lineClash1}>We Build</span>
				<span className={styles.lineSerif}>Digital Products</span>
				<span className={styles.lineClash2}>for Impact.</span>
			</h1>
		</div>
	);
};

const styles = {
	overlay: css`
		position: absolute;
		inset: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: center;
		pointer-events: none;
		padding: 0 10%;
	`,
	title: css`
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.25rem;
		color: #fff;
		font-weight: 300;
		line-height: 1.15;
	`,
	lineClash1: css`
		font-family: 'Clash Display', sans-serif;
		font-weight: 300;
		font-size: 110px;
		line-height: 1.17;
		letter-spacing: 0.02em;
		animation: ${slideUp} 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
		animation-delay: 0.2s;
		opacity: 0;
	`,
	lineClash2: css`
		font-family: 'Clash Display', sans-serif;
		font-weight: 300;
		font-size: 110px;
		line-height: 1.17;
		letter-spacing: 0.02em;
		margin-left: 5%;
		animation: ${slideUp} 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
		animation-delay: 0.5s;
		opacity: 0;
	`,
	lineSerif: css`
		font-family: 'Baskerville', 'Libre Baskerville', serif;
		font-style: italic;
		font-size: 130px;
		width: 900px;
		margin-left: 12%;
		animation: ${slideUp} 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
		animation-delay: 0.35s;
		opacity: 0;
	`,
};
