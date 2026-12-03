package com.example.demo.controller;

import com.example.demo.model.Agendamento;
import com.example.demo.repository.AgendamentoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agendamentos")
@CrossOrigin(origins = "*")
public class AgendamentoController {

    @Autowired
    private AgendamentoRepository repository;

    @PostMapping
    public ResponseEntity<?> criarAgendamento(@RequestBody Agendamento agendamento) {
        if (agendamento.getNomeCompleto() == null || agendamento.getNomeCompleto().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", "Informe o nome completo."));
        }
        if (agendamento.getDataHora() == null) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", "Informe a data e hora do agendamento."));
        }
        if (agendamento.getTurma() == null || agendamento.getTurma().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", "Selecione a turma."));
        }

        Agendamento salvo = repository.save(agendamento);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @GetMapping
    public List<Agendamento> listarTodos() {
        return repository.findAll(Sort.by(Sort.Direction.ASC, "dataHora"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizarAgendamento(@PathVariable Long id, @RequestBody Agendamento dados) {
        return repository.findById(id)
                .map(existente -> {
                    if (dados.getNomeCompleto() != null && !dados.getNomeCompleto().isBlank()) {
                        existente.setNomeCompleto(dados.getNomeCompleto());
                    }
                    if (dados.getDataHora() != null) {
                        existente.setDataHora(dados.getDataHora());
                    }
                    if (dados.getNumeroAlunos() != null) {
                        existente.setNumeroAlunos(dados.getNumeroAlunos());
                    }
                    if (dados.getFinalidadeUso() != null) {
                        existente.setFinalidadeUso(dados.getFinalidadeUso());
                    }
                    if (dados.getEquipamentos() != null) {
                        existente.setEquipamentos(dados.getEquipamentos());
                    }
                    if (dados.getTurma() != null) {
                        existente.setTurma(dados.getTurma());
                    }
                    return ResponseEntity.ok((Object) repository.save(existente));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("mensagem", "Agendamento não encontrado.")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluirAgendamento(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("mensagem", "Agendamento não encontrado."));
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
