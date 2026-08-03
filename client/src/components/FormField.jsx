import "./FormField.css";

function FormField({
    id,
    label,
    type = "text",
    name,
    value,
    onChange,
    required = false,
}) {
    return (
        <div className="form-field">
            <label htmlFor={id}>{label}</label>

            <input
                id={id}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required={required}
            />
        </div>
    );
}

export default FormField;