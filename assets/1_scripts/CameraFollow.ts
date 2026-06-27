import { _decorator, Component, Node, Vec3 } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('CameraFollow')
export class CameraFollow extends Component {
    @property({ type: Node })
    target: Node = null!;

    @property
    followY = false;

    private _offset = new Vec3();
    private _pos = new Vec3();

    start(): void {
        Vec3.subtract(this._offset, this.node.worldPosition, this.target.worldPosition);
    }

    lateUpdate(): void {
        if (!this.target) return;
        const t = this.target.worldPosition;
        this._pos.set(t.x + this._offset.x, this.node.worldPosition.y, t.z + this._offset.z);
        if (this.followY) this._pos.y = t.y + this._offset.y;
        this.node.setWorldPosition(this._pos);
    }
}
