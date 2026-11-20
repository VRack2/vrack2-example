const { Device, Port, Action } = require("vrack2-core");

/**
 *  Тестовое устройство для проверки персистентности журнала:
 *  пишет notify/terminal события в journal-db, которые должны
 *  пережить остановку и перезапуск сервиса.
 * */
class JournalTester extends Device {

    inputs() {
        return {
            'ping': Port.standard().description('Сигнал тестирования журнала (любое значение)'),
        }
    }

    actions() {
        return {
            'die': Action.global().description('Тест terminate-пути: устройство сообщает о фатальной ошибке (this.terminate)'),
        }
    }

    actionDie() {
        this.terminate(new Error('JournalTester: фатальная ошибка (тест terminate-пути)'))
    }

    shares = {
        count: 0,
        lastValue: null,
        lastPing: null,
    }

    onStart() {
        this.terminal('JournalTester: устройство запущено');
        this.notify('JournalTester: готов к работе');
    }

    onStop() {
        this.terminal(`JournalTester: остановлено, обработано пингов: ${this.shares.count}`);
    }

    inputPing(data) {
        this.shares.count++;
        this.shares.lastValue = data;
        this.shares.lastPing = Date.now();
        this.render();
        const msg = `Пинг #${this.shares.count}: ${JSON.stringify(data)}`;
        if (this.shares.count % 2 === 0) this.notify(msg);
        else this.terminal(msg);
    }
}

module.exports = JournalTester;
