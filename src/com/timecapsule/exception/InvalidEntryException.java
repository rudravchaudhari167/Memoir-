package com.timecapsule.exception;

/**
 * Custom checked exception to handle invalid user entries across the application.
 * Part of Module III: Exception Handling and File I/O.
 */
public class InvalidEntryException extends Exception {
    private static final long serialVersionUID = 1L;
    
    private final String fieldName;

    /**
     * Constructs an InvalidEntryException with a descriptive message.
     * @param message Description of the validation error
     */
    public InvalidEntryException(String message) {
        super(message);
        this.fieldName = "General";
    }

    /**
     * Constructs an InvalidEntryException specifying the problematic field name and message.
     * @param fieldName Name of the invalid field (e.g., "Title", "Date")
     * @param message Description of the error
     */
    public InvalidEntryException(String fieldName, String message) {
        super("[" + fieldName + "] " + message);
        this.fieldName = fieldName;
    }

    /**
     * Constructs an InvalidEntryException wrapping another underlying cause.
     * @param message Description of the error
     * @param cause Underlying throwable
     */
    public InvalidEntryException(String message, Throwable cause) {
        super(message, cause);
        this.fieldName = "General";
    }

    public String getFieldName() {
        return fieldName;
    }
}
