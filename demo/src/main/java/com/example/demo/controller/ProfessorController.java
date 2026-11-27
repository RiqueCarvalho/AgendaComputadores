package com.example.demo.controller;

import com.example.demo.model.Professor;
import com.example.demo.repository.ProfessorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/professores")
@CrossOrigin(origins = "*")
public class ProfessorController {

    @Autowired
    private ProfessorRepository repository;

    @GetMapping
    public List<Professor> listar() {
        return repository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody Professor professor) {
        if (professor.getNome() == null || professor.getNome().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", "Informe o nome do professor."));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(professor));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @RequestBody Professor dados) {
        return repository.findById(id)
                .map(existente -> {
                    if (dados.getNome() != null && !dados.getNome().isBlank()) {
                        existente.setNome(dados.getNome());
                    }
                    existente.setStatus(dados.getStatus());
                    return ResponseEntity.ok((Object) repository.save(existente));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("mensagem", "Professor não encontrado.")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("mensagem", "Professor não encontrado."));
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
