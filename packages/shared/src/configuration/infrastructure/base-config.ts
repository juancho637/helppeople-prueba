export abstract class BaseConfig<T> {
  protected abstract build(): T;

  private _config?: T;

  get config(): T {
    if (!this._config) {
      this._config = this.build();
    }
    return this._config;
  }

  private static readonly instances = new WeakMap<
    Function,
    BaseConfig<unknown>
  >();

  static getInstance<C extends BaseConfig<unknown>>(this: new () => C): C {
    if (!BaseConfig.instances.has(this)) {
      BaseConfig.instances.set(this, new this());
    }
    return BaseConfig.instances.get(this) as C;
  }
}
