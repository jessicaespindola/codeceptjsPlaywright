export function buildUser() {
  const suffix = `${Date.now()}${Math.random().toString(16).slice(2, 8)}`;
  return {
    username: `aluno${suffix}`,
    password: `Senha${suffix}`,
  };
}
