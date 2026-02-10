import * as THREE from 'three';

export type TextLine = {
	text: string;
	fontFamily: string;
	fontStyle?: 'normal' | 'italic';
	fontWeight?: string | number;
	/** Fallback genérico: serif para Baskerville, sans-serif para Clash Display */
	generic?: 'serif' | 'sans-serif';
};

export class Drawer {
	public texture: THREE.CanvasTexture;
	public aspect: number;

	private _ctx: CanvasRenderingContext2D;
	private readonly _margin = 80;
	private readonly _lineGap = 28;
	private readonly _fontSize = 85;

	constructor(private _lines: TextLine[], dpr: number = 1) {
		const logicalWidth = 1024;
		const logicalHeight = logicalWidth / 2.2;
		const canvas = document.createElement('canvas');
		canvas.width = Math.round(logicalWidth * dpr);
		canvas.height = Math.round(logicalHeight * dpr);
		this._ctx = canvas.getContext('2d')!;
		this._ctx.scale(dpr, dpr);
		this.aspect = logicalWidth / logicalHeight;
		this.texture = new THREE.CanvasTexture(canvas);
		this.texture.generateMipmaps = false;
		this.texture.minFilter = THREE.LinearFilter;
		this.texture.magFilter = THREE.LinearFilter;
	}

	draw = () => {
		const ctx = this._ctx;
		const logicalWidth = 1024;
		const logicalHeight = logicalWidth / 2.2;

		ctx.clearRect(0, 0, logicalWidth, logicalHeight);

		ctx.textAlign = 'left';
		ctx.textBaseline = 'top';
		ctx.fillStyle = '#fff';

		// Medir altura total del bloque de texto
		const lineHeights: number[] = [];
		for (let i = 0; i < this._lines.length; i++) {
			const line = this._lines[i];
			ctx.font = this._fontString(line);
			const metrics = ctx.measureText(line.text);
			const lineHeight = this._fontSize * 1.15;
			lineHeights.push(lineHeight);
		}

		const totalBlockHeight =
			lineHeights.reduce((a, b) => a + b, 0) + this._lineGap * (this._lines.length - 1);
		let y = (logicalHeight - totalBlockHeight) / 2;

		for (let i = 0; i < this._lines.length; i++) {
			const line = this._lines[i];
			ctx.font = this._fontString(line);
			ctx.fillText(line.text, this._margin, y);
			y += lineHeights[i] + this._lineGap;
		}
	};

	private _fontString(line: TextLine): string {
		const style = line.fontStyle ?? 'normal';
		const weight = line.fontWeight ?? 'normal';
		const generic = line.generic ?? 'sans-serif';
		return `${style} ${weight} ${this._fontSize}px "${line.fontFamily}", ${generic}`;
	}
}
