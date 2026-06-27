import { _decorator, Component, Node } from 'cc';
import { GameManager } from './GameManager';

const { ccclass, property } = _decorator;

@ccclass('RedirectButton')
export class RedirectButton extends Component {
    onEnable(): void {
        this.node.on(Node.EventType.TOUCH_END, this.onClick, this);
    }

    onDisable(): void {
        this.node.off(Node.EventType.TOUCH_END, this.onClick, this);
    }

    private onClick(): void {
        GameManager.instance?.redirect();
    }
}
