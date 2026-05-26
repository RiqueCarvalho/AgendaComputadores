window.onload = function () {

    // ATUALIZAR
    document.querySelector(".update").onclick = function () {

        alert("Página atualizada com sucesso!");
    };

    // REMOVER
    document.querySelectorAll(".btn-vermelho")
    .forEach(function(botao){

        botao.onclick = function(){

            this.closest("tr").remove();

            alert("Reserva removida!");
        };
    });

    // EDITAR
    document.querySelectorAll(".btn-amarelo")
    .forEach(function(botao){

        botao.onclick = function(){

            let linha = this.closest("tr");

            let professor = linha.children[0];
            let data = linha.children[1];
            let horario = linha.children[2];

            professor.innerText =
            prompt("Professor:", professor.innerText);

            data.innerText =
            prompt("Data:", data.innerText);

            horario.innerText =
            prompt("Horário:", horario.innerText);

            alert("Dados editados!");
        };
    });
};