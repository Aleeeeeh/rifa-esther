using ApiChaRifaEster.Data;
using ApiChaRifaEster.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowSpecificOrigins",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173","https://rifa-esther.vercel.app")
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowSpecificOrigins");

app.MapPost("/chaRifa/participante/{nomeParticipante}", async ([FromRoute] string nomeParticipante, AppDbContext db) =>
{
    try
    {
        Participante participante = new()
        {
            Nome = nomeParticipante
        };

        db.Participante.Add(participante);
        await db.SaveChangesAsync();

        return Results.Created($"/chaRifa/participante/{participante.Id}", participante);
    }
    catch (Exception ex)
    {
        return Results.Problem(ex.Message);
    }
});

app.MapGet("/chaRifa/participante", async (AppDbContext db) =>
{
    return await db.Participante.ToListAsync();
});

app.MapPost("/chaRifa/sorteio", async (AppDbContext db) =>
{
    try
    {
        List<Sorteio> listaSorteio = await db.Sorteio.ToListAsync();

        if (listaSorteio.Count > 0)
            return Results.Conflict(new { response = "Os n�meros do sorteio j� foram criados." });

        List<Sorteio> sorteios = Enumerable.Range(1, 50).Select(numero => new Sorteio
        {
            Numero = numero
        }).ToList();

        await db.Sorteio.AddRangeAsync(sorteios);
        await db.SaveChangesAsync();

        return Results.Created("/chaRifa/sorteio", sorteios);
    }
    catch (Exception ex)
    {
        return Results.Problem($"Erro ao gravar sorteios: {ex.Message}");
    }
});

app.MapPut("/chaRifa/sorteio", async (SorteioParticipanteDto dto, AppDbContext db) =>
{
    try
    {
        Sorteio? sorteio = await db.Sorteio
                        .Include(s => s.Participante)
                        .FirstOrDefaultAsync(s => s.Numero == dto.Numero);

        if (sorteio is null)
        {
            return Results.NotFound($"N�mero {dto.Numero} n�o existe no sorteio.");
        }

        if (sorteio.FoiEscolhido)
            return Results.Conflict(new { response = $"N�mero {dto.Numero} j� foi marcado pelo participante {sorteio.Participante?.Nome}" });

        sorteio.ParticipanteId = dto.ParticipanteId;
        sorteio.FoiEscolhido = true;
        await db.SaveChangesAsync();

        return Results.Ok(new { response = $"N�mero {dto.Numero} marcado com sucesso" });
    }
    catch (Exception ex)
    {
        return Results.Problem($"Erro ao marcar n�mero: {ex.Message}");
    }
});

app.MapGet("/chaRifa/sorteio", async (AppDbContext db) =>
{
    return await db.Sorteio
        .Include(s => s.Participante)
        .OrderBy(s => s.Numero)
        .ToListAsync();
});

app.MapGet("/chaRifa/sorteio/numero/{numero}", async ([FromRoute] int numero, AppDbContext db) =>
{
    return await db.Sorteio
    .Include(s => s.Participante)
    .Where(s => s.Numero == numero)
    .Select(s => new { s.Participante })
    .FirstOrDefaultAsync();
});

app.Run();
