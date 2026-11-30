package com.example.demo.config;

import com.example.demo.model.Agendamento;
import com.example.demo.model.Professor;
import com.example.demo.model.Usuario;
import com.example.demo.repository.AgendamentoRepository;
import com.example.demo.repository.ProfessorRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDatabase(
            UsuarioRepository usuarioRepository,
            ProfessorRepository professorRepository,
            AgendamentoRepository agendamentoRepository) {
        return args -> {
            if (usuarioRepository.count() == 0) {
                Usuario admin = new Usuario();
                admin.setRg("11.111.111-1");
                admin.setSenha("admin123");
                admin.setCargo("ADMIN");

                Usuario professor = new Usuario();
                professor.setRg("12.345.678-9");
                professor.setSenha("1234");
                professor.setCargo("PROFESSOR");

                usuarioRepository.saveAll(List.of(admin, professor));
            }

            if (professorRepository.count() == 0) {
                professorRepository.saveAll(List.of(
                        new Professor("Carlos Almeida", "Agendado"),
                        new Professor("Mariana Souza", "Agendado"),
                        new Professor("Ricardo Oliveira", "Cancelado")
                ));
            }

            if (agendamentoRepository.count() == 0) {
                agendamentoRepository.saveAll(List.of(
                        criarAgendamento("Carlos Almeida", LocalDateTime.of(2026, 9, 2, 7, 0), 32, "Aula de Programação", "Informática", "1º EM"),
                        criarAgendamento("Mariana Souza", LocalDateTime.of(2026, 9, 15, 13, 0), 28, "Pesquisa Escolar", "Notebook", "7º Ano A"),
                        criarAgendamento("Ricardo Oliveira", LocalDateTime.of(2026, 9, 18, 8, 0), 30, "Quiz Interativo", "Celulares", "6º Ano A"),
                        criarAgendamento("Carlos Almeida", LocalDateTime.of(2026, 11, 27, 9, 50), 30, "Prática de Banco de Dados", "Informática", "1º EM"),
                        criarAgendamento("Mariana Souza", LocalDateTime.of(2026, 11, 30, 14, 0), 25, "Edição de Documentos", "Notebook", "7º Ano A")
                ));
            }
        };
    }

    private Agendamento criarAgendamento(
            String nomeCompleto,
            LocalDateTime dataHora,
            Integer numeroAlunos,
            String finalidadeUso,
            String equipamentos,
            String turma) {
        Agendamento a = new Agendamento();
        a.setNomeCompleto(nomeCompleto);
        a.setDataHora(dataHora);
        a.setNumeroAlunos(numeroAlunos);
        a.setFinalidadeUso(finalidadeUso);
        a.setEquipamentos(equipamentos);
        a.setTurma(turma);
        return a;
    }
}
