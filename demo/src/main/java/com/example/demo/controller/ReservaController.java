package controller;

import model.Reserva;
import repository.ReservaRepository;

import java.util.List;

public class ControleReservas {

    public static void main(String[] args) {

        ReservaRepository repository = new ReservaRepository();

        List<Reserva> reservas = repository.listarReservas();

        System.out.println("===== CONTROLE DE RESERVAS =====");

        for (Reserva r : reservas) {

            System.out.println("ID: " + r.getId());
            System.out.println("Professor: " + r.getProfessor());
            System.out.println("Data: " + r.getData());
            System.out.println("Horário: " + r.getHorario());

            System.out.println("----------------------");
        }

        // EXEMPLO EDITAR
        repository.editarReserva(
                1,
                "Professor Editado",
                "25/09/2026",
                "13:00 - 15:00"
        );

        // EXEMPLO EXCLUIR
        // repository.excluirReserva(1);
    }
}