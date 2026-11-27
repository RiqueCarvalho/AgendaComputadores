package com.example.demo.repository;

import com.example.demo.model.Reserva;

import java.util.ArrayList;
import java.util.List;

public class ReservaRepository {

    private static List<Reserva> reservas = new ArrayList<>();

    // SALVAR
    public void adicionarReserva(Reserva reserva) {
        reservas.add(reserva);
    }

    // LISTAR
    public List<Reserva> listarReservas() {
        return reservas;
    }

    // EXCLUIR
    public void excluirReserva(int id) {

        reservas.removeIf(reserva -> reserva.getId() == id);
    }

    // EDITAR
    public void editarReserva(int id, String professor, String data, String horario) {

        for (Reserva reserva : reservas) {

            if (reserva.getId() == id) {

                reserva.setProfessor(professor);
                reserva.setData(data);
                reserva.setHorario(horario);
            }
        }
    }
}