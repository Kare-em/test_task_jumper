import { _decorator, Component } from 'cc';

const { ccclass } = _decorator;

@ccclass('Obstacle')
export class Obstacle extends Component {
    triggered = false;
    passed = false;
}
