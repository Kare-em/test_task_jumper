import { _decorator, Component, Vec3, Quat, tween, Tween, animation } from 'cc';

const { ccclass, property } = _decorator;

export enum PlayerState {
    Idle,
    Running,
    Jumping,
    Fallen,
}

@ccclass('PlayerController')
export class PlayerController extends Component {
    @property
    speed = 8;

    @property
    jumpHeight = 2.2;

    @property
    jumpDuration = 0.6;

    @property
    fallDuration = 0.4;

    @property
    fallForward = 0.5;

    @property({ type: animation.AnimationController })
    anim: animation.AnimationController = null!;

    @property
    runParam = 'Run';

    @property
    jumpParam = 'Jump';

    state = PlayerState.Idle;

    private _startPos = new Vec3();
    private _startRot = new Quat();
    private _baseY = 0;
    private _jumpT = 0;
    private _fallT = 0;
    private _pos = new Vec3();

    onLoad(): void {
        this.node.getPosition(this._startPos);
        this.node.getRotation(this._startRot);
        this._baseY = this._startPos.y;
    }

    get height(): number {
        return this.node.position.y - this._baseY;
    }

    get forward(): number {
        return this.node.position.z;
    }

    startRun(): void {
        this.state = PlayerState.Running;
        this.setRun(true);
    }

    jump(): boolean {
        if (this.state !== PlayerState.Running) return false;
        this.state = PlayerState.Jumping;
        this._jumpT = 0;
        console.log('[Anim] trigger', this.jumpParam);
        this.anim?.setValue(this.jumpParam, true);
        return true;
    }

    fall(): void {
        this.state = PlayerState.Fallen;
        this._fallT = 0;
        this.setRun(false); // в idle; отдельной анимации падения нет
        // заваливаем модель: поворот ведём твином, горизонталь и подъём — в update()
        const yaw = this.node.eulerAngles.y;
        Tween.stopAllByTarget(this.node);
        tween(this.node)
            .to(this.fallDuration, { eulerAngles: new Vec3(90, yaw, 0) }, { easing: 'quadOut' })
            .start();
    }

    stop(): void {
        this.state = PlayerState.Idle;
        this.node.getPosition(this._pos);
        this._pos.y = this._baseY;
        this.node.setPosition(this._pos);
        this.setRun(false);
    }

    reset(): void {
        Tween.stopAllByTarget(this.node);
        this.node.setPosition(this._startPos);
        this.node.setRotation(this._startRot);
        this.state = PlayerState.Idle;
        this.setRun(false);
    }

    update(dt: number): void {
        if (this.state === PlayerState.Running || this.state === PlayerState.Jumping) {
            this.node.getPosition(this._pos);
            this._pos.z += this.speed * dt;

            if (this.state === PlayerState.Jumping) {
                this._jumpT += dt / this.jumpDuration;
                if (this._jumpT >= 1) {
                    this._pos.y = this._baseY;
                    this.state = PlayerState.Running;
                } else {
                    // Парабола: 4h * t * (1 - t) даёт пик jumpHeight в середине.
                    this._pos.y = this._baseY + 4 * this.jumpHeight * this._jumpT * (1 - this._jumpT);
                }
            }
            this.node.setPosition(this._pos);
        } else if (this.state === PlayerState.Fallen) {
            // импульс затухает до нуля за fallDuration — проскальзывает и встаёт
            this._fallT += dt;
            const k = Math.max(0, 1 - this._fallT / this.fallDuration);
            if (k > 0 || this._pos.y < 1) {
                this.node.getPosition(this._pos);
                this._pos.z += this.speed * this.fallForward * k * dt;
                if (this._pos.y < 1) this._pos.y = Math.min(1, this._pos.y + dt / this.fallDuration);
                this.node.setPosition(this._pos);
            }
        }
    }

    private setRun(v: boolean): void {
        console.log('[Anim] set', this.runParam, '=', v);
        this.anim?.setValue(this.runParam, v);
    }
}
