package com.example.demo.controller;

import java.util.Map;
import java.util.Objects;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Usuario;
import com.example.demo.repository.UsuarioRepository;

@RestController
@RequestMapping("/api/login")
@CrossOrigin(origins = "*")
public class LoginController {

    @Autowired
    private UsuarioRepository repository;

    @PostMapping
    public Map<String, String> autenticar(@RequestBody Usuario loginDados) {
        if (loginDados.getRg() == null || loginDados.getSenha() == null) {
            return Map.of("status", "erro", "mensagem", "Informe o RG e a senha.");
        }

        Optional<Usuario> usuarioOpt = repository.findByRg(loginDados.getRg().trim());

        if (usuarioOpt.isPresent()) {
            Usuario usuario = usuarioOpt.get();
            if (Objects.equals(usuario.getSenha(), loginDados.getSenha())) {
                String cargo = usuario.getCargo() != null ? usuario.getCargo() : "PROFESSOR";
                return Map.of(
                    "status", "sucesso",
                    "cargo", cargo,
                    "redirect", "ADMIN".equalsIgnoreCase(cargo) ? "TelaPrincipalAdm.html" : "index.html"
                );
            }
        }

        return Map.of("status", "erro", "mensagem", "RG ou Senha incorretos");
    }
}
