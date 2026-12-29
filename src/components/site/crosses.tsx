const cross = 'absolute size-[13px] bg-[linear-gradient(currentColor,currentColor),linear-gradient(currentColor,currentColor)] bg-[size:1px_100%,100%_1px] bg-center bg-no-repeat text-iron-grey-700'
const PLACES = ['-top-[7px] left-[2.5%]', '-top-[7px] right-[2.5%]', '-bottom-[7px] left-[2.5%]', '-bottom-[7px] right-[2.5%]']

/** Cruces finas sobre las líneas de una sección enmarcada. El contenedor lleva `relative border-y`. */
export const Crosses = () => PLACES.map((place) => <span key={place} aria-hidden="true" className={`${cross} ${place}`} />)
