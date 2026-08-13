import usuariosDefault from "../data/usuarios.json";

export const registrarUsuario = (usuario) => {
  const usuariosLocales = JSON.parse(localStorage.getItem("usuarios")) || [];
  const todosUsuarios = [...usuariosDefault, ...usuariosLocales];

  const existeUsuario = todosUsuarios.find(
    (u) => u.email.toLowerCase().trim() === usuario.email.toLowerCase().trim()
  );

  if (existeUsuario) {
    return {
      ok: false,
      mensaje: "Ya existe una cuenta registrada con ese correo electrónico"
    };
  }

  const nuevoUsuario = {
    id: Date.now(),
    nombre: usuario.nombre.trim(),
    email: usuario.email.trim().toLowerCase(),
    password: usuario.password,
    rol: usuario.rol || "bibliotecario"
  };

  usuariosLocales.push(nuevoUsuario);
  localStorage.setItem("usuarios", JSON.stringify(usuariosLocales));

  return {
    ok: true,
    mensaje: "Usuario registrado correctamente",
    usuario: nuevoUsuario
  };
};

export const loginUsuario = (email, password) => {
  const usuariosLocales = JSON.parse(localStorage.getItem("usuarios")) || [];
  const todosUsuarios = [...usuariosDefault, ...usuariosLocales];

  const emailNorm = (email || "").toLowerCase().trim();
  const encontrado = todosUsuarios.find(
    (u) => u.email.toLowerCase().trim() === emailNorm && u.password === password
  );

  if (encontrado) {
    return {
      ...encontrado,
      rol: encontrado.rol || (encontrado.email === "admin@gmail.com" ? "bibliotecario" : "bibliotecario")
    };
  }

  return null;
};