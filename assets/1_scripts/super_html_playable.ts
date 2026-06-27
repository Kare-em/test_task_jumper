/**
 * super-html playable adapter
 * @help https://store.cocos.com/app/detail/3657
 * @home https://github.com/magician-f/cocos-playable-demo
 * @author https://github.com/magician-f
 */
export class super_html_playable {
    /** Включены ли отправки событий AppLovin (управляется галочкой в GameManager). */
    private _appLovinEnabled: boolean = true;

    /** Включить/выключить отправку событий AppLovin Playable Analytics. */
    set_applovin_enabled(enabled: boolean) {
        this._appLovinEnabled = enabled;
    }

    /**
     * Отправить предопределённое событие в AppLovin Playable Analytics.
     * Вызов всегда оборачивается проверкой наличия window.ALPlayableAnalytics,
     * как требует документация AppLovin (для безопасной работы при локальном
     * тестировании и при показе через другие сети).
     */
    trackAppLovinEvent(eventName: string) {
        if (!this._appLovinEnabled) return;
        //@ts-ignore
        if (typeof window.ALPlayableAnalytics != 'undefined') {
            //@ts-ignore
            window.ALPlayableAnalytics.trackEvent(eventName);
        }
        console.log('[AppLovin]', eventName);
    }

    download() {
        console.log("download");
        //@ts-ignore
        window.super_html && super_html.download();
    }

    downloadMoloco() {
        //@ts-ignore
        FbPlayableAd.onCTAClick();
    }

    /** Сигнал о завершении игры. По требованию платформы вызывается ровно один раз. */
    private _gameEnded: boolean = false;
    game_end() {
        if (this._gameEnded) return;
        this._gameEnded = true;
        console.log("game end");
        //@ts-ignore
        window.super_html && super_html.game_end();
    }

    /**
     * 是否隐藏下载按钮，意味着使用平台注入的下载按钮
     * channel : google
     */
    is_hide_download() {
        //@ts-ignore
        if (window.super_html && super_html.is_hide_download) {
            //@ts-ignore
            return super_html.is_hide_download();
        }
        return false
    }



    /**
     * 设置商店地址
     * channel : unity
     * @param url https://play.google.com/store/apps/details?id=com.unity3d.auicreativetestapp
     */
    set_google_play_url(url: string) {
        //@ts-ignore
        window.super_html && (super_html.google_play_url = url);
        console.log("set_google_play_url", url);
    }

    /**
    * 设置商店地址
    * channel : unity
    * @param url https://apps.apple.com/us/app/ad-testing/id1463016906
    */
    set_app_store_url(url: string) {
        //@ts-ignore
        window.super_html && (super_html.appstore_url = url);
        console.log("set_app_store_url", url);
    }
}
export default new super_html_playable();

