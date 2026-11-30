function EstadoCarga({ error }) {
    return (
        <div className="container py-4">
            {error ? (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            ) : (
                <p role="status">Cargando productos...</p>
            )}
        </div>
    );
}

export default EstadoCarga;