export class CustomerApplicationError extends Error {
  private constructor(
    message: string,
    public readonly code:
      | 'CUSTOMER_NOT_FOUND'
      | 'CUSTOMER_OWNER_NOT_FOUND'
      | 'CUSTOMER_EMAIL_ALREADY_EXISTS'
      | 'CUSTOMER_INVALID_INPUT',
  ) {
    super(message);
    this.name = 'CustomerApplicationError';
  }

  static missingCustomer(id: string): CustomerApplicationError {
    return new CustomerApplicationError(`Customer ${id} was not found`, 'CUSTOMER_NOT_FOUND');
  }

  static missingOwner(ownerId: string): CustomerApplicationError {
    return new CustomerApplicationError(
      `Customer owner ${ownerId} was not found`,
      'CUSTOMER_OWNER_NOT_FOUND',
    );
  }

  static duplicateEmail(email: string): CustomerApplicationError {
    return new CustomerApplicationError(
      `Customer email ${email.trim().toLowerCase()} already exists`,
      'CUSTOMER_EMAIL_ALREADY_EXISTS',
    );
  }

  static invalidInput(message: string): CustomerApplicationError {
    return new CustomerApplicationError(message, 'CUSTOMER_INVALID_INPUT');
  }
}
