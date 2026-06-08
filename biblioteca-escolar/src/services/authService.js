export const registrarUsuario = (usuario) => {
  const usuarios =
    JSON.parse(localStorage.getItem("usuarios")) || [];

  const existeUsuario = usuarios.find(
    (u) =>
      u.email.toLowerCase() === usuario.email.toLowerCase()
  );

  if (existeUsuario) {
    return {
      ok: false,
      mensaje: "Ya existe una cuenta con ese email"
    };
  }

  usuarios.push(usuario);

  localStorage.setItem(
    "usuarios",
    JSON.stringify(usuarios)
  );

  return {
    ok: true,
    mensaje: "Usuario registrado correctamente"
  };
};

export const loginUsuario = (email, password) => {
  const usuarios =
    JSON.parse(localStorage.getItem("usuarios")) || [];

  return usuarios.find(
    (u) =>
      u.email === email &&
      u.password === password
  );
};