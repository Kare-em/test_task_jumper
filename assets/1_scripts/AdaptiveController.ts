import { _decorator, Component, view, screen, ResolutionPolicy, Node, log } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('AdaptiveController')
export class AdaptiveController extends Component {
    @property({ tooltip: 'Ширина дизайн-разрешения' })
    public designWidth: number = 1080;

    @property({ tooltip: 'Высота дизайн-разрешения' })
    public designHeight: number = 1080;

    @property({ tooltip: 'Порог соотношения width/height для переключения на fitHeight' })
    public aspectThreshold: number = 0.7;

    @property({ type: [Node] })
    portrait: Node[] = [];
    @property({ type: [Node] })
    landscape: Node[] = [];

    onLoad(): void {
        this.updateFit();
        view.on('canvas-resize', this.updateFit, this);
    }

    onDestroy(): void {
        view.off('canvas-resize', this.updateFit, this);
    }

    private updateFit(): void {
        const { width, height } = screen.windowSize;
        const ratio = width / height;
        const policy = ratio > this.aspectThreshold ? ResolutionPolicy.FIXED_HEIGHT : ResolutionPolicy.FIXED_WIDTH;
        view.setDesignResolutionSize(this.designWidth, this.designHeight, policy);
        this.portrait.forEach(element => {
            if (!element) {
                log("Element is null in portrait array");
                return;
            }
            element.active = ratio <= 1;
            element.updateWorldTransform();
        });
        this.landscape.forEach(element => {
            if (!element) {
                log("Element is null in landscape array");
                return;
            }
            element.active = ratio > 1;
            element.updateWorldTransform();
        });
    }
}
