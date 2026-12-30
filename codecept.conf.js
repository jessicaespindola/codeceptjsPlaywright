import { setCommonPlugins, setHeadlessWhen } from '@codeceptjs/configure';

setHeadlessWhen(process.env.CI);
setCommonPlugins();

const baseUrl = process.env.CODECEPT_URL || `http://localhost:${process.env.PORT || 3000}`;

export const config = {
  tests: './tests/**/*_test.js',
  output: './output',
  timeout: 30,
  maskSensitiveData: true,
  webServer: {
    command: 'npm run app',
    url: `${baseUrl}/api/health`,
    timeout: 60000,
  },
  helpers: {
    Playwright: {
      url: baseUrl,
      browser: 'chromium',
      show: !process.env.CI,
      waitForNavigation: 'load',
    },
    REST: {
      endpoint: baseUrl,
      defaultHeaders: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    },
    JSONResponse: {
      requestHelper: 'REST',
    },
  },
  include: {
    loginPage: './pages/Login.js',
    registerPage: './pages/Register.js',
    tasksPage: './pages/Tasks.js',
    taskList: './pages/TaskList.js',
    userData: './data/UserData.js',
  },
  plugins: {
    auth: {
      enabled: true,
      saveToFile: false,
      inject: 'loginAs',
      users: {
        demo: {
          login: (I) => {
            I.amOnPage('/');
            I.fillField('Usuário', 'demo', '#login-form');
            I.fillField('Senha', secret('demo'), '#login-form');
            I.click('Entrar', '#login-form');
            I.see('Olá, demo');
          },
          check: (I) => {
            I.amOnPage('/');
            I.see('Olá, demo');
          },
        },
      },
    },
    junitReporter: {
      enabled: true,
    },
    testomatio: {
      enabled: true,
      require: '@testomatio/reporter/codecept',
      html: true,
    },
  },
  serial: '@serial',
  mocha: {
    reporterOptions: {
      'codeceptjs-cli-reporter': {
        stdout: '-',
        options: {
          verbose: false,
          steps: true,
        },
      },
    },
  },
  name: 'codeceptjs-estudos',
};
