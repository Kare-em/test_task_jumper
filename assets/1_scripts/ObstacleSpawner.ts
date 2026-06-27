import { _decorator, Component, Node, Prefab, instantiate, math } from 'cc';
import { Obstacle } from './Obstacle';

const { ccclass, property } = _decorator;

@ccclass('ObstacleSpawner')
export class ObstacleSpawner extends Component {
    @property({ type: Prefab })
    template: Prefab = null!;

    @property
    count = 10;

    @property
    startZ = 24;

    @property
    minGap = 6;

    @property
    maxGap = 11;

    private _items: Node[] = [];

    start(): void {
        for (let i = 0; i < this.count; i++) {
            const node = instantiate(this.template);
            node.active = true;
            node.setParent(this.node);
            this._items.push(node);
        }
        this.template.active = false;
        this.reset();
    }

    get items(): readonly Node[] {
        return this._items;
    }

     reset(): void {
        let z = this.startZ;
        for (const node of this._items) {
            node.setPosition(node.position.x, node.position.y, z);
            const ob = node.getComponent(Obstacle)!;
            ob.triggered = false;
            ob.passed = false;
            z += math.lerp(this.minGap, this.maxGap, Math.random());
        }
    }
}
