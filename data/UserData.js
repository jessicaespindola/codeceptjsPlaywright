import { buildUser } from '../support/user.js';

const { I } = inject();

class UserData {
  constructor() {
    this._created = [];
  }

  async createUser(data = {}) {
    const generated = buildUser();
    const user = {
      username: data.username || generated.username,
      password: data.password || generated.password,
    };

    const response = await I.sendPostRequest('/api/register', {
      username: user.username,
      password: user.password,
      confirmPassword: user.password,
    });

    if (response.status !== 201) {
      throw new Error(response.data?.error || `Não foi possível cadastrar ${user.username}`);
    }

    this._created.push(user.username);
    return user;
  }

  track(username) {
    if (username && username !== 'demo') {
      this._created.push(username);
    }
  }

  async _after() {
    for (const username of [...this._created].reverse()) {
      try {
        await I.sendDeleteRequest(`/api/users/${encodeURIComponent(username)}`);
      } catch {
        // A limpeza não deve falhar o cenário.
      }
    }
    this._created = [];
  }
}

export default UserData;
