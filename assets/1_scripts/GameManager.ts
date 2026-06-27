import { _decorator, Component, Node, UIOpacity, Vec3, tween, Tween } from 'cc';
import { PlayerController, PlayerState } from './PlayerController';
import { ObstacleSpawner } from './ObstacleSpawner';
import { Obstacle } from './Obstacle';
import sdk from './super_html_playable';

const { ccclass, property } = _decorator;

enum State {
    Ready,
    Running,
    Dead,
    Ended,
}

@ccclass('GameManager')
export class GameManager extends Component {
    static instance: GameManager = null!;

    @property({ type: PlayerController })
    player: PlayerController = null!;

    @property({ type: ObstacleSpawner })
    spawner: ObstacleSpawner = null!;

    @property({ type: Node, tooltip: 'Полноэкранный узел, ловящий тап-прыжок' })
    inputCatcher: Node = null!;

    @property({ type: Node })
    endcard: Node = null!;

    @property({ type: Node })
    bounceTarget: Node = null!;

    @property
    endcardFadeDuration = 0.35;

    @property
    bounceScale = 0.12;

    @property
    bouncePeriod = 0.45;

    @property
    winCubes = 5;

    @property
    maxHits = 2;

    @property
    hitDepth = 0.7;

    @property
    clearHeight = 0.9;

    @property
    restartDelay = 1;

    @property
    appStoreUrl = 'https://www.apple.com/app-store/';

    @property
    googlePlayUrl = 'https://play.google.com/store/games';

    private _state = State.Ready;
    private _cleared = 0;
    private _pendingWin = false;
    private _hits = 0;
    private _timer = 0;

    onLoad(): void {
        GameManager.instance = this;
    }

    start(): void {
        sdk.set_app_store_url(this.appStoreUrl);
        sdk.set_google_play_url(this.googlePlayUrl);

        if (this.endcard) this.endcard.active = false;
        this.inputCatcher.on(Node.EventType.TOUCH_START, this.onTap, this);

        this.beginRun();
    }

    private beginRun(): void {
        this._cleared = 0;
        this._pendingWin = false;
        this._state = State.Running;
        this.player.startRun();
    }

    private onTap(): void {
        if (this._state === State.Ended) {
            this.redirect('endcard');
            return;
        }
        if (this._state !== State.Running) return;

        this.player.jump();
    }

    update(dt: number): void {
        if (this._state === State.Running) {
            this.checkCollision();
            this.countCleared();
            if (this._pendingWin && this.player.state === PlayerState.Running) {
                this.win();
            }
        } else if (this._state === State.Dead) {
            this._timer -= dt;
            if (this._timer <= 0) this.beginRun();
        }
    }

    private checkCollision(): void {
        if (this.player.height >= this.clearHeight) return; // в прыжке — пропускаем
        const z = this.player.forward;
        for (const node of this.spawner.items) {
            const ob = node.getComponent(Obstacle)!;
            if (ob.triggered) continue;
            if (Math.abs(node.position.z - z) < this.hitDepth) {
                ob.triggered = true;
                this.onHit();
                break;
            }
        }
    }

    private countCleared(): void {
        const z = this.player.forward;
        for (const node of this.spawner.items) {
            const ob = node.getComponent(Obstacle)!;
            if (ob.passed || ob.triggered) continue;
            if (node.position.z < z) {
                ob.passed = true;
                this._cleared++;
                this.reportProgress();
                if (this._cleared >= this.winCubes) {
                    this._pendingWin = true; // победа сработает после приземления
                    return;
                }
            }
        }
    }

    private onHit(): void {
        this._hits++;
        this.player.fall();

        if (this._hits >= this.maxHits) {
            this.endGame();
        } else {
            this._state = State.Dead;
            this._timer = this.restartDelay;
            this.scheduleOnce(() => this.spawner.reset(), this.restartDelay * 0.5);
            this.scheduleOnce(() => this.player.reset(), this.restartDelay * 0.5);
        }
    }

    private win(): void {
        this.player.stop(); 
        this.endGame();
    }

    private endGame(): void {
        if (this._state === State.Ended) return;
        this._state = State.Ended;
        this.showEndcard();
        this.startBounce();
    }

    private showEndcard(): void {
        if (!this.endcard) return;
        this.endcard.active = true;

        let op = this.endcard.getComponent(UIOpacity);
        if (!op) op = this.endcard.addComponent(UIOpacity);
        op.opacity = 0;
        Tween.stopAllByTarget(op);
        tween(op)
            .to(this.endcardFadeDuration, { opacity: 255 }, { easing: 'quadOut' })
            .start();
    }

    private startBounce(): void {
        if (!this.bounceTarget) return;

        const base = this.bounceTarget.getScale().clone();
        const peak = new Vec3(base.x * (1 + this.bounceScale), base.y * (1 + this.bounceScale), base.z);
        Tween.stopAllByTarget(this.bounceTarget);
        this.bounceTarget.setScale(base);
        tween(this.bounceTarget)
            .repeatForever(
                tween(this.bounceTarget)
                    .to(this.bouncePeriod, { scale: peak }, { easing: 'sineOut' })
                    .to(this.bouncePeriod, { scale: base }, { easing: 'sineIn' }),
            )
            .start();
    }

    redirect(): void {
        console.log('[CTA]');
        sdk.download();
        sdk.game_end();
    }

    private reportProgress(): void {
        const ratio = this._cleared / this.winCubes;
        console.log('[Progress]', this._cleared, '/', this.winCubes, `(${Math.round(ratio * 100)}%)`);
    }
}
